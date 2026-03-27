import type { PartnerStackClient as IPartnerStackClient, PartnerStackPaginatedResponse } from './types.js';
import {
  AuthError,
  NotFoundError,
  ValidationError,
  RateLimitError,
  ServerError,
  PartnerStackError,
} from './errors.js';

const BASE_URL = 'https://api.partnerstack.com/api/v2';
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT = 30_000;
const WRITE_TIMEOUT = 15_000;
const VERSION = '0.1.1';

interface ClientOptions {
  publicKey: string;
  secretKey: string;
  baseUrl?: string;
  maxRetries?: number;
  timeout?: number;
}

export class PartnerStackClient implements IPartnerStackClient {
  private authHeader: string;
  private baseUrl: string;
  private maxRetries: number;
  private timeout: number;

  constructor(options: ClientOptions) {
    const credentials = Buffer.from(`${options.publicKey}:${options.secretKey}`).toString('base64');
    this.authHeader = `Basic ${credentials}`;
    this.baseUrl = options.baseUrl ?? BASE_URL;
    this.maxRetries = options.maxRetries ?? MAX_RETRIES;
    this.timeout = options.timeout ?? REQUEST_TIMEOUT;
  }

  /**
   * Make an HTTP request to the PartnerStack API.
   *
   * IMPORTANT: PartnerStack wraps all responses in { status, message, data }.
   * This method automatically unwraps `data` before returning — callers always
   * receive the payload directly, never the envelope.
   */
  async request<T>(options: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
    path: string;
    query?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
  }): Promise<T> {
    const url = new URL(this.baseUrl + options.path);

    if (options.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const headers: Record<string, string> = {
      Authorization: this.authHeader,
      Accept: 'application/json',
      'User-Agent': `partnerstack-cli/${VERSION}`,
    };

    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    let lastError: Error | undefined;
    const isWrite = options.method !== 'GET';
    const effectiveTimeout = isWrite ? Math.min(this.timeout, WRITE_TIMEOUT) : this.timeout;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), effectiveTimeout);

        const response = await fetch(url.toString(), {
          method: options.method,
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Parse the response body
        const text = await response.text();

        if (response.ok) {
          if (!text) return undefined as T;

          const parsed = JSON.parse(text);

          // PartnerStack wraps all responses in { status, message, data }
          // Unwrap `data` — if it doesn't exist (e.g. 204), return undefined
          if (parsed && typeof parsed === 'object' && 'data' in parsed) {
            return parsed.data as T;
          }

          // Fallback: return parsed body as-is (shouldn't happen in practice)
          return parsed as T;
        }

        // Parse error body
        let errorMessage: string;
        try {
          const parsed = JSON.parse(text);
          // PartnerStack puts detail in `error` field, fallback to `message`
          errorMessage = parsed.error ?? parsed.message ?? text;
        } catch {
          errorMessage = text || response.statusText;
        }

        switch (response.status) {
          case 401:
          case 403:
            throw new AuthError(errorMessage);
          case 404:
            throw new NotFoundError(errorMessage);
          case 400:
          case 422:
            throw new ValidationError(errorMessage);
          case 429: {
            const retryAfter = parseInt(response.headers.get('retry-after') ?? '', 10);
            const err = new RateLimitError(errorMessage, isNaN(retryAfter) ? undefined : retryAfter);
            if (attempt < this.maxRetries) {
              const delay = err.retryAfter
                ? err.retryAfter * 1000
                : Math.min(1000 * Math.pow(2, attempt), 10_000);
              await sleep(delay);
              lastError = err;
              continue;
            }
            throw err;
          }
          default:
            if (response.status >= 500) {
              const err = new ServerError(errorMessage, response.status);
              if (attempt < this.maxRetries) {
                await sleep(Math.min(1000 * Math.pow(2, attempt), 10_000));
                lastError = err;
                continue;
              }
              throw err;
            }
            throw new PartnerStackError(errorMessage, 'API_ERROR', response.status);
        }
      } catch (error) {
        if (error instanceof PartnerStackError) throw error;

        const isAbort =
          error instanceof Error &&
          (error.name === 'AbortError' || String(error.message).includes('aborted'));

        if (isAbort) {
          lastError = new PartnerStackError(
            `Request timed out after ${effectiveTimeout / 1000}s: ${options.method} ${options.path}`,
            'TIMEOUT',
          );
          if (!isWrite && attempt < this.maxRetries) {
            await sleep(Math.min(1000 * Math.pow(2, attempt), 10_000));
            continue;
          }
          throw lastError;
        }

        if (error instanceof TypeError && String(error.message).includes('fetch')) {
          throw new PartnerStackError(`Network error: ${error.message}`, 'NETWORK_ERROR');
        }

        throw error;
      }
    }

    throw lastError ?? new PartnerStackError('Request failed after retries', 'MAX_RETRIES');
  }

  async get<T>(path: string, query?: Record<string, any>): Promise<T> {
    return this.request<T>({ method: 'GET', path, query });
  }

  async post<T>(path: string, body?: unknown, query?: Record<string, any>): Promise<T> {
    return this.request<T>({ method: 'POST', path, query, body });
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>({ method: 'PATCH', path, body });
  }

  async delete<T>(path: string, query?: Record<string, any>): Promise<T> {
    return this.request<T>({ method: 'DELETE', path, query });
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>({ method: 'PUT', path, body });
  }

  /**
   * Async generator for cursor-based pagination.
   * PartnerStack uses `starting_after` (last item's `key`) + `has_more` boolean.
   * Caller receives each page's `items` array.
   */
  async *paginate<T>(options: {
    path: string;
    query?: Record<string, any>;
    limit?: number;
  }): AsyncGenerator<T[], void, undefined> {
    let cursor: string | undefined;
    const limit = options.limit ?? 100;

    while (true) {
      const query = { ...options.query, limit, ...(cursor ? { starting_after: cursor } : {}) };

      const response = await this.request<PartnerStackPaginatedResponse<T>>({
        method: 'GET',
        path: options.path,
        query,
      });

      if (response.items && response.items.length > 0) {
        yield response.items;
      }

      if (!response.has_more || !response.items?.length) {
        break;
      }

      // Cursor is the `key` of the last item
      const lastItem = response.items[response.items.length - 1] as any;
      cursor = lastItem?.key;
      if (!cursor) break;
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
