import { Command } from 'commander';
import { saveConfig } from '../../core/config.js';
import { output, outputError } from '../../core/output.js';
import type { GlobalOptions } from '../../core/types.js';

export function registerLoginCommand(program: Command): void {
  program
    .command('login')
    .description('Authenticate with your PartnerStack API key')
    .option('--api-key <key>', 'API key (skips interactive prompt)')
    .action(async (opts) => {
      const globalOpts = program.opts() as GlobalOptions;

      try {
        let apiKey = opts.apiKey || process.env.PARTNERSTACK_API_KEY;

        // Interactive prompt if no key provided and we're in a TTY
        if (!apiKey) {
          if (!process.stdin.isTTY) {
            outputError(
              new Error('No API key provided. Use --api-key or set PARTNERSTACK_API_KEY'),
              globalOpts,
            );
            return;
          }

          console.log('Get your API key from: https://app.partnerstack.com/settings/api\n');

          const [major] = process.versions.node.split('.').map(Number);
          if (major < 20) {
            outputError(
              new Error('Interactive login requires Node.js 20+. Use --api-key or set PARTNERSTACK_API_KEY instead.'),
              globalOpts,
            );
            return;
          }
          const { password } = await import('@inquirer/prompts');
          apiKey = await password({
            message: 'Enter your API key:',
            mask: '*',
          });
        }

        if (!apiKey) {
          outputError(new Error('No API key provided'), globalOpts);
          return;
        }

        await saveConfig({ api_key: apiKey });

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
