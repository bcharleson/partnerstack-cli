import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const rewardsList: CommandDefinition = {
  name: 'rewards_list',
  group: 'rewards',
  subcommand: 'list',
  description: 'List all rewards.',
  examples: ['partnerstack rewards list', 'partnerstack rewards list --limit 50'],
  inputSchema: z.object({
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
    endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
  }),
  cliMappings: {
    options: [
      { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250)' },
      { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page' },
      { field: 'endingBefore', flags: '--ending-before <cursor>', description: 'Cursor for previous page' },
    ],
  },
  endpoint: { method: 'GET', path: '/rewards' },
  fieldMappings: { limit: 'query', startingAfter: 'query', endingBefore: 'query' },
  handler: (input, client) => executeCommand(rewardsList, input, client),
};

const rewardsCreate: CommandDefinition = {
  name: 'rewards_create',
  group: 'rewards',
  subcommand: 'create',
  description: 'Create a reward for a partner.',
  examples: [
    'partnerstack rewards create --partnership-key <key> --amount 5000 --currency USD',
  ],
  inputSchema: z.object({
    partnership_key: z.string().describe('Partnership key to reward'),
    amount: z.coerce.number().describe('Reward amount in cents'),
    currency: z.string().default('USD').optional().describe('Currency code (default: USD)'),
    description: z.string().optional().describe('Reward description'),
  }),
  cliMappings: {
    options: [
      { field: 'partnership_key', flags: '--partnership-key <key>', description: 'Partnership to reward' },
      { field: 'amount', flags: '--amount <cents>', description: 'Amount in cents' },
      { field: 'currency', flags: '--currency <code>', description: 'Currency code' },
      { field: 'description', flags: '--description <text>', description: 'Reward description' },
    ],
  },
  endpoint: { method: 'POST', path: '/rewards' },
  fieldMappings: { partnership_key: 'body', amount: 'body', currency: 'body', description: 'body' },
  handler: (input, client) => executeCommand(rewardsCreate, input, client),
};

export const allRewardsCommands: CommandDefinition[] = [
  rewardsList,
  rewardsCreate,
];
