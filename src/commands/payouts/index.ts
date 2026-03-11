import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const payoutsList: CommandDefinition = {
  name: 'payouts_list',
  group: 'payouts',
  subcommand: 'list',
  description: 'List all payouts. Amounts are in cents. Status: new, pending, successful, failed.',
  examples: [
    'partnerstack payouts list',
    'partnerstack payouts list --limit 50 --order-by -created_at',
  ],
  inputSchema: z.object({
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
    endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
    minCreated: z.coerce.number().optional().describe('Min created timestamp (epoch ms)'),
    maxCreated: z.coerce.number().optional().describe('Max created timestamp (epoch ms)'),
    orderBy: z.string().optional().describe('Sort order (created_at or -created_at)'),
  }),
  cliMappings: {
    options: [
      { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250)' },
      { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page' },
      { field: 'endingBefore', flags: '--ending-before <cursor>', description: 'Cursor for previous page' },
      { field: 'minCreated', flags: '--min-created <timestamp>', description: 'Min created (epoch ms)' },
      { field: 'maxCreated', flags: '--max-created <timestamp>', description: 'Max created (epoch ms)' },
      { field: 'orderBy', flags: '--order-by <order>', description: 'Sort: created_at or -created_at' },
    ],
  },
  endpoint: { method: 'GET', path: '/payouts' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    minCreated: 'query',
    maxCreated: 'query',
    orderBy: 'query',
  },
  handler: (input, client) => executeCommand(payoutsList, input, client),
};

export const allPayoutsCommands: CommandDefinition[] = [payoutsList];
