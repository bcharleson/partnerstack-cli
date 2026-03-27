import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const linksList: CommandDefinition = {
  name: 'links_list',
  group: 'links',
  subcommand: 'list',
  description: 'List all referral links for a partnership.',
  examples: ['partnerstack links list <partnership-key>'],
  inputSchema: z.object({
    identifier: z.string().describe('Partnership key (key field from partnerships list)'),
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
  }),
  cliMappings: {
    args: [{ field: 'identifier', name: 'partnership-key', required: true }],
    options: [
      { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250)' },
      { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page' },
    ],
  },
  endpoint: { method: 'GET', path: '/links/partnership/{identifier}' },
  fieldMappings: { identifier: 'path', limit: 'query', startingAfter: 'query' },
  handler: (input, client) => executeCommand(linksList, input, client),
};

export const allLinksCommands: CommandDefinition[] = [linksList];
