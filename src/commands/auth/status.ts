import { Command } from 'commander';
import { loadConfig, getConfigPath } from '../../core/config.js';
import { resolveApiKey } from '../../core/auth.js';
import { output, outputError } from '../../core/output.js';
import type { GlobalOptions } from '../../core/types.js';

export function registerStatusCommand(program: Command): void {
  program
    .command('status')
    .description('Show current authentication status')
    .action(async () => {
      const globalOpts = program.opts() as GlobalOptions;

      try {
        let apiKey: string | undefined;

        try {
          apiKey = await resolveApiKey(globalOpts.apiKey);
        } catch {
          // No key available
        }

        if (!apiKey) {
          const result = {
            authenticated: false,
            config_path: getConfigPath(),
            message: 'Not authenticated. Run: partnerstack login',
          };

          if (globalOpts.output === 'pretty' || process.stdin.isTTY) {
            console.log('Not authenticated.');
            console.log('Run: partnerstack login');
          } else {
            output(result, globalOpts);
          }
          return;
        }

        const config = await loadConfig();
        const result = {
          authenticated: true,
          config_path: getConfigPath(),
          key_source: globalOpts.apiKey
            ? 'flag'
            : process.env.PARTNERSTACK_API_KEY
              ? 'env'
              : 'config',
          key_preview: config?.api_key
            ? `${config.api_key.slice(0, 8)}...`
            : apiKey.slice(0, 8) + '...',
        };

        if (globalOpts.output === 'pretty' || process.stdin.isTTY) {
          console.log('Authenticated');
          console.log(`Key source: ${result.key_source}`);
          console.log(`Key preview: ${result.key_preview}`);
        } else {
          output(result, globalOpts);
        }
      } catch (error) {
        outputError(error, globalOpts);
      }
    });
}
