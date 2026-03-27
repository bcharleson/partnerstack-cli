import { Command } from 'commander';
import { saveConfig } from '../../core/config.js';
import { output, outputError } from '../../core/output.js';
import type { GlobalOptions } from '../../core/types.js';

export function registerLoginCommand(program: Command): void {
  program
    .command('login')
    .description('Authenticate with your PartnerStack API keys (public key + secret key)')
    .option('--api-key <key>', 'Public key pk_* (skips interactive prompt)')
    .option('--secret-key <key>', 'Secret key sk_* (skips interactive prompt)')
    .action(async (opts) => {
      const globalOpts = program.opts() as GlobalOptions;

      try {
        let apiKey = opts.apiKey || process.env.PARTNERSTACK_API_KEY;
        let secretKey = opts.secretKey || process.env.PARTNERSTACK_SECRET_KEY;

        // Interactive prompt if either key is missing and we're in a TTY
        if (!apiKey || !secretKey) {
          if (!process.stdin.isTTY) {
            outputError(
              new Error(
                'Missing keys. Provide --api-key <pk_*> and --secret-key <sk_*>, or set PARTNERSTACK_API_KEY + PARTNERSTACK_SECRET_KEY',
              ),
              globalOpts,
            );
            return;
          }

          console.log('Get your API keys from: https://app.partnerstack.com/settings/api\n');

          const [major] = process.versions.node.split('.').map(Number);
          if (major < 20) {
            outputError(
              new Error('Interactive login requires Node.js 20+. Use --api-key and --secret-key flags instead.'),
              globalOpts,
            );
            return;
          }

          const { password } = await import('@inquirer/prompts');

          if (!apiKey) {
            apiKey = await password({
              message: 'Enter your public key (pk_*):',
              mask: '*',
            });
          }

          if (!secretKey) {
            secretKey = await password({
              message: 'Enter your secret key (sk_*):',
              mask: '*',
            });
          }
        }

        if (!apiKey) {
          outputError(new Error('Public key (pk_*) is required'), globalOpts);
          return;
        }
        if (!secretKey) {
          outputError(new Error('Secret key (sk_*) is required'), globalOpts);
          return;
        }

        await saveConfig({ api_key: apiKey, secret_key: secretKey });

        const result = {
          status: 'authenticated',
          config_path: '~/.partnerstack-cli/config.json',
        };

        if (globalOpts.output === 'pretty' || process.stdin.isTTY) {
          console.log('\nAuthenticated successfully!');
          console.log('Config saved to ~/.partnerstack-cli/config.json');
        } else {
          output(result, globalOpts);
        }
      } catch (error) {
        outputError(error, globalOpts);
      }
    });
}
