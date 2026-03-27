import { loadConfig } from './config.js';
import { AuthError } from './errors.js';

export interface PartnerStackCredentials {
  publicKey: string;
  secretKey: string;
}

export async function resolveCredentials(
  flagPublicKey?: string,
  flagSecretKey?: string,
): Promise<PartnerStackCredentials> {
  const publicKey = flagPublicKey ?? process.env.PARTNERSTACK_API_KEY;
  const secretKey = flagSecretKey ?? process.env.PARTNERSTACK_SECRET_KEY;

  if (publicKey && secretKey) return { publicKey, secretKey };

  const config = await loadConfig();
  const resolvedPublicKey = publicKey ?? config?.api_key;
  const resolvedSecretKey = secretKey ?? config?.secret_key;

  if (resolvedPublicKey && resolvedSecretKey) {
    return { publicKey: resolvedPublicKey, secretKey: resolvedSecretKey };
  }

  if (!resolvedPublicKey && !resolvedSecretKey) {
    throw new AuthError(
      'No API credentials found. Set PARTNERSTACK_API_KEY + PARTNERSTACK_SECRET_KEY, use --api-key + --secret-key, or run: partnerstack login',
    );
  }
  if (!resolvedPublicKey) {
    throw new AuthError(
      'Public key (pk_*) missing. Set PARTNERSTACK_API_KEY, use --api-key, or run: partnerstack login',
    );
  }
  throw new AuthError(
    'Secret key (sk_*) missing. Set PARTNERSTACK_SECRET_KEY, use --secret-key, or run: partnerstack login',
  );
}
