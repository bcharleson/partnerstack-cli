import { Command } from 'commander';
import { registerAllCommands } from './commands/index.js';

const program = new Command();

program
  .name('partnerstack')
  .description('CLI and MCP server for the PartnerStack partner program API')
  .version('0.1.2')
  .option('--api-key <key>', 'Public key pk_* (overrides PARTNERSTACK_API_KEY env var and stored config)')
  .option('--secret-key <key>', 'Secret key sk_* (overrides PARTNERSTACK_SECRET_KEY env var and stored config)')
  .option('--output <format>', 'Output format: json (default) or pretty', 'json')
  .option('--pretty', 'Shorthand for --output pretty')
  .option('--quiet', 'Suppress output, exit codes only')
  .option('--fields <fields>', 'Comma-separated list of fields to include in output');

registerAllCommands(program);

program.parse();
