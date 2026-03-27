import { Command } from 'commander';
import { loadConfig, getConfigPath } from '../../core/config.js';
import { resolveCredentials } from '../../core/auth.js';
import { output, outputError } from '../../core/output.js';
import type { GlobalOptions } from '../../core/types.js';

export function registerStatusCommand(program: Command): void {
  program
    .command('status')
    .description('Show current authentication status')
    .action(async () => {
      const globalOpts = program.opts() as GlobalOptions;

      try {
        let publicKey: string | undefined;
        let secretKey: string | undefined;

        try {
          const creds = await resolveCredentials(globalOpts.apiKey, globalOpts.secretKey);
          publicKey = creds.publicKey;
          secretKey = creds.secretKey;
        } catch {
          // No credentials available — will report unauthenticated below
        }

        if (!publicKey || !secretKey) {
          const config = await loadConfig();
          const missingKeys: string[] = [];
          if (!publicKey && !config?.api_key) missingKeys.push('public key (pk_*)');
          if (!secretKey && !config?.secret_key) missingKeys.push('secret key (sk_*)');

          const result = {
            authenticated: false,
            config_path: getConfigPath(),
            missing: missingKeys,
            message: 'Not authenticated. Run: partnerstack login',
          };

          if (globalOpts.output === 'pretty' || process.stdin.isTTY) {
            console.log('Not authenticated.');
            if (missingKeys.length) console.log(`Missing: ${missingKeys.join(', ')}`);
            console.log('Run: partnerstack login');
          } else {
            output(result, globalOpts);
          }
          return;
        }

        const config = await loadConfig();
        const keySource = globalOpts.apiKey ? 'flag' : process.env.PARTNERSTACK_API_KEY ? 'env' : 'config';

        const result = {
          authenticated: true,
          config_path: getConfigPath(),
          key_source: keySource,
          public_key_preview: publicKey.slice(0, 10) + '...',
          secret_key_present: true,
        };

        if (config?.api_key) {
          Object.assign(result, { public_key_preview: config.api_key.slice(0, 10) + '...' });
        }

        if (globalOpts.output === 'pretty' || process.stdin.isTTY) {
          console.log('Authenticated');
          console.log(`Key source:         ${result.key_source}`);
          console.log(`Public key preview: ${result.public_key_preview}`);
          console.log(`Secret key:         present`);
        } else {
          output(result, globalOpts);
        }
      } catch (error) {
        outputError(error, globalOpts);
      }
    });
}
