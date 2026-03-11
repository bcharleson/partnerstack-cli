import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const marketplaceListPrograms: CommandDefinition = {
  name: 'marketplace_list_programs',
  group: 'marketplace',
  subcommand: 'list-programs',
  description: 'List programs available in the PartnerStack marketplace (Partner API).',
  examples: [
    'partnerstack marketplace list-programs',
    'partnerstack marketplace list-programs --category "saas" --limit 50',
  ],
  inputSchema: z.object({
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
    endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
    category: z.string().optional().describe('Filter by marketplace category'),
    minCreated: z.coerce.number().optional().describe('Min created timestamp (epoch ms)'),
    maxCreated: z.coerce.number().optional().describe('Max created timestamp (epoch ms)'),
  }),
  cliMappings: {
    options: [
      { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250)' },
      { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page' },
      { field: 'endingBefore', flags: '--ending-before <cursor>', description: 'Cursor for previous page' },
      { field: 'category', flags: '--category <category>', description: 'Filter by marketplace category' },
      { field: 'minCreated', flags: '--min-created <timestamp>', description: 'Min created (epoch ms)' },
      { field: 'maxCreated', flags: '--max-created <timestamp>', description: 'Max created (epoch ms)' },
    ],
  },
  endpoint: { method: 'GET', path: '/marketplace/programs' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    category: 'query',
    minCreated: 'query',
    maxCreated: 'query',
  },
  handler: (input, client) => executeCommand(marketplaceListPrograms, input, client),
};

const marketplaceGetProgram: CommandDefinition = {
  name: 'marketplace_get_program',
  group: 'marketplace',
  subcommand: 'get-program',
  description: 'Retrieve details of a specific marketplace program.',
  examples: ['partnerstack marketplace get-program <key>'],
  inputSchema: z.object({
    key: z.string().describe('Marketplace program key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/marketplace/programs/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(marketplaceGetProgram, input, client),
};

export const allMarketplaceCommands: CommandDefinition[] = [
  marketplaceListPrograms,
  marketplaceGetProgram,
];
