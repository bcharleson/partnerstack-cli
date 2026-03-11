import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const dealsList: CommandDefinition = {
  name: 'deals_list',
  group: 'deals',
  subcommand: 'list',
  description: 'List all deals in your PartnerStack program.',
  examples: [
    'partnerstack deals list',
    'partnerstack deals list --limit 50 --partnership-key <key>',
  ],
  inputSchema: z.object({
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
    endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
    minCreated: z.coerce.number().optional().describe('Min created timestamp (epoch ms)'),
    maxCreated: z.coerce.number().optional().describe('Max created timestamp (epoch ms)'),
    minUpdated: z.coerce.number().optional().describe('Min updated timestamp (epoch ms)'),
    maxUpdated: z.coerce.number().optional().describe('Max updated timestamp (epoch ms)'),
    partnershipKey: z.string().optional().describe('Filter by partnership key'),
    orderBy: z.string().optional().describe('Sort order'),
  }),
  cliMappings: {
    options: [
      { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250)' },
      { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page' },
      { field: 'endingBefore', flags: '--ending-before <cursor>', description: 'Cursor for previous page' },
      { field: 'minCreated', flags: '--min-created <timestamp>', description: 'Min created (epoch ms)' },
      { field: 'maxCreated', flags: '--max-created <timestamp>', description: 'Max created (epoch ms)' },
      { field: 'minUpdated', flags: '--min-updated <timestamp>', description: 'Min updated (epoch ms)' },
      { field: 'maxUpdated', flags: '--max-updated <timestamp>', description: 'Max updated (epoch ms)' },
      { field: 'partnershipKey', flags: '--partnership-key <key>', description: 'Filter by partnership' },
      { field: 'orderBy', flags: '--order-by <order>', description: 'Sort order' },
    ],
  },
  endpoint: { method: 'GET', path: '/deals' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    minCreated: 'query',
    maxCreated: 'query',
    minUpdated: 'query',
    maxUpdated: 'query',
    partnershipKey: 'query',
    orderBy: 'query',
  },
  handler: (input, client) => executeCommand(dealsList, input, client),
};

const dealsGet: CommandDefinition = {
  name: 'deals_get',
  group: 'deals',
  subcommand: 'get',
  description: 'Retrieve a single deal by key.',
  examples: ['partnerstack deals get <key>'],
  inputSchema: z.object({
    key: z.string().describe('Deal key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/deals/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(dealsGet, input, client),
};

const dealsCreate: CommandDefinition = {
  name: 'deals_create',
  group: 'deals',
  subcommand: 'create',
  description: 'Create a new deal attributed to a partner.',
  examples: [
    'partnerstack deals create --partnership-key <key> --name "Enterprise Deal" --value 50000',
  ],
  inputSchema: z.object({
    partnership_key: z.string().describe('Partnership key to attribute this deal to'),
    name: z.string().describe('Deal name'),
    value: z.coerce.number().optional().describe('Deal value'),
    currency: z.string().optional().describe('Currency code (e.g., USD)'),
    stage: z.string().optional().describe('Deal stage'),
    close_date: z.coerce.number().optional().describe('Expected close date (epoch ms)'),
  }),
  cliMappings: {
    options: [
      { field: 'partnership_key', flags: '--partnership-key <key>', description: 'Partnership to attribute deal to' },
      { field: 'name', flags: '--name <name>', description: 'Deal name' },
      { field: 'value', flags: '--value <amount>', description: 'Deal value' },
      { field: 'currency', flags: '--currency <code>', description: 'Currency code' },
      { field: 'stage', flags: '--stage <stage>', description: 'Deal stage' },
      { field: 'close_date', flags: '--close-date <timestamp>', description: 'Close date (epoch ms)' },
    ],
  },
  endpoint: { method: 'POST', path: '/deals' },
  fieldMappings: {
    partnership_key: 'body',
    name: 'body',
    value: 'body',
    currency: 'body',
    stage: 'body',
    close_date: 'body',
  },
  handler: (input, client) => executeCommand(dealsCreate, input, client),
};

const dealsUpdate: CommandDefinition = {
  name: 'deals_update',
  group: 'deals',
  subcommand: 'update',
  description: 'Update an existing deal.',
  examples: ['partnerstack deals update <key> --stage "closed_won" --value 75000'],
  inputSchema: z.object({
    key: z.string().describe('Deal key'),
    name: z.string().optional().describe('New deal name'),
    value: z.coerce.number().optional().describe('New deal value'),
    currency: z.string().optional().describe('Currency code'),
    stage: z.string().optional().describe('New stage'),
    close_date: z.coerce.number().optional().describe('New close date (epoch ms)'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'name', flags: '--name <name>', description: 'New deal name' },
      { field: 'value', flags: '--value <amount>', description: 'New value' },
      { field: 'currency', flags: '--currency <code>', description: 'Currency code' },
      { field: 'stage', flags: '--stage <stage>', description: 'New stage' },
      { field: 'close_date', flags: '--close-date <timestamp>', description: 'Close date (epoch ms)' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/deals/{key}' },
  fieldMappings: { key: 'path', name: 'body', value: 'body', currency: 'body', stage: 'body', close_date: 'body' },
  handler: (input, client) => executeCommand(dealsUpdate, input, client),
};

const dealsDelete: CommandDefinition = {
  name: 'deals_delete',
  group: 'deals',
  subcommand: 'delete',
  description: 'Archive/delete a deal.',
  examples: ['partnerstack deals delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Deal key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/deals/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(dealsDelete, input, client),
};

const dealsConvert: CommandDefinition = {
  name: 'deals_convert',
  group: 'deals',
  subcommand: 'convert',
  description: 'Convert a deal to a customer/transaction.',
  examples: ['partnerstack deals convert <key> --customer-key "cus_123"'],
  inputSchema: z.object({
    key: z.string().describe('Deal key'),
    customer_key: z.string().optional().describe('External customer key to assign'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'customer_key', flags: '--customer-key <key>', description: 'External customer key' },
    ],
  },
  endpoint: { method: 'POST', path: '/deals/{key}/convert' },
  fieldMappings: { key: 'path' },
  handler: async (input, client) => {
    const { key, ...body } = input;
    const bodyPayload = Object.fromEntries(Object.entries(body).filter(([, v]) => v !== undefined));
    return client.post(`/deals/${encodeURIComponent(key as string)}/convert`, Object.keys(bodyPayload).length ? bodyPayload : undefined);
  },
};

export const allDealsCommands: CommandDefinition[] = [
  dealsList,
  dealsGet,
  dealsCreate,
  dealsUpdate,
  dealsDelete,
  dealsConvert,
];
