import { z } from 'zod';

export interface CliMapping {
  args?: Array<{
    field: string;
    name: string;
    required?: boolean;
  }>;
  options?: Array<{
    field: string;
    flags: string;
    description?: string;
  }>;
}

export interface CommandDefinition<TInput extends z.ZodObject<any> = z.ZodObject<any>> {
  /** Unique identifier, used as MCP tool name. e.g., "partnerships_list" */
  name: string;

  /** CLI group. e.g., "partnerships" */
  group: string;

  /** CLI subcommand name. e.g., "list" */
  subcommand: string;

  /** Human-readable description (used in --help AND MCP tool description) */
  description: string;

  /** Detailed examples for --help output */
  examples?: string[];

  /** Zod schema defining all inputs */
  inputSchema: TInput;

  /** Maps Zod fields to CLI constructs (args and options) */
  cliMappings: CliMapping;

  /** HTTP method and path template */
  endpoint: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
    path: string;
  };

  /**
   * Where each input field goes in the HTTP request.
   * Keys are camelCase Zod field names; values are 'path' | 'query' | 'body'.
   * Query fields are automatically converted to snake_case for the API.
   */
  fieldMappings: Record<string, 'path' | 'query' | 'body'>;

  /** Optional key to nest body fields under (rarely used for PartnerStack) */
  bodyWrapper?: string;

  /** The handler function */
  handler: (input: z.infer<TInput>, client: PartnerStackClient) => Promise<unknown>;
}

export interface PartnerStackClient {
  request<T>(options: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
    path: string;
    query?: Record<string, string | number | boolean | undefined>;
    body?: unknown;
  }): Promise<T>;

  get<T>(path: string, query?: Record<string, any>): Promise<T>;
  post<T>(path: string, body?: unknown, query?: Record<string, any>): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string, query?: Record<string, any>): Promise<T>;
  put<T>(path: string, body?: unknown): Promise<T>;
}

/** Shape of PartnerStack list responses after envelope unwrapping */
export interface PartnerStackPaginatedResponse<T> {
  items: T[];
  has_more: boolean;
  total?: number;
}

export interface PartnerStackConfig {
  api_key: string;
  secret_key: string;
}

export interface GlobalOptions {
  apiKey?: string;
  secretKey?: string;
  output?: 'json' | 'pretty';
  quiet?: boolean;
  fields?: string;
  pretty?: boolean;
}
