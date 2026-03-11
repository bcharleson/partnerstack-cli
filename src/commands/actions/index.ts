import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const actionsList: CommandDefinition = {
  name: 'actions_list',
  group: 'actions',
  subcommand: 'list',
  description: 'List all partner actions.',
  examples: ['partnerstack actions list', 'partnerstack actions list --limit 50'],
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
  endpoint: { method: 'GET', path: '/actions' },
  fieldMappings: { limit: 'query', startingAfter: 'query', endingBefore: 'query' },
  handler: (input, client) => executeCommand(actionsList, input, client),
};

const actionsCreate: CommandDefinition = {
  name: 'actions_create',
  group: 'actions',
  subcommand: 'create',
  description: 'Record a partner action to trigger action-based rewards.',
  examples: [
    'partnerstack actions create --partnership-key <key> --action-type "demo_booked"',
  ],
  inputSchema: z.object({
    partnership_key: z.string().describe('Partnership key to record action for'),
    action_type: z.string().describe('The type/name of the action'),
    meta: z.string().optional().describe('JSON string of additional metadata'),
  }),
  cliMappings: {
    options: [
      { field: 'partnership_key', flags: '--partnership-key <key>', description: 'Partnership key' },
      { field: 'action_type', flags: '--action-type <type>', description: 'Action type/name' },
      { field: 'meta', flags: '--meta <json>', description: 'Additional metadata as JSON string' },
    ],
  },
  endpoint: { method: 'POST', path: '/actions' },
  fieldMappings: { partnership_key: 'body', action_type: 'body', meta: 'body' },
  handler: async (input, client) => {
    const body: Record<string, any> = {
      partnership_key: input.partnership_key,
      action_type: input.action_type,
    };
    if (input.meta) {
      try {
        body.meta = JSON.parse(input.meta as string);
      } catch {
        body.meta = input.meta;
      }
    }
    return client.post('/actions', body);
  },
};

const actionsDelete: CommandDefinition = {
  name: 'actions_delete',
  group: 'actions',
  subcommand: 'delete',
  description: 'Archive/delete an action.',
  examples: ['partnerstack actions delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Action key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/actions/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(actionsDelete, input, client),
};

export const allActionsCommands: CommandDefinition[] = [
  actionsList,
  actionsCreate,
  actionsDelete,
];
