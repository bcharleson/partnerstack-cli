import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const customersList: CommandDefinition = {
  name: 'customers_list',
  group: 'customers',
  subcommand: 'list',
  description: 'List all customers in your PartnerStack program.',
  examples: [
    'partnerstack customers list',
    'partnerstack customers list --limit 50',
    'partnerstack customers list --order-by -created_at',
  ],
  inputSchema: z.object({
    limit: z.coerce.number().min(1).max(250).default(25).optional(),
    startingAfter: z.string().optional().describe('Pagination cursor — key of the last item'),
    endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
    minCreated: z.coerce.number().optional().describe('Min created timestamp (epoch ms)'),
    maxCreated: z.coerce.number().optional().describe('Max created timestamp (epoch ms)'),
    orderBy: z.enum(['created_at', '-created_at']).optional().describe('Sort order'),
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
  endpoint: { method: 'GET', path: '/customers' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    minCreated: 'query',
    maxCreated: 'query',
    orderBy: 'query',
  },
  handler: (input, client) => executeCommand(customersList, input, client),
};

const customersGet: CommandDefinition = {
  name: 'customers_get',
  group: 'customers',
  subcommand: 'get',
  description: 'Retrieve a single customer by key.',
  examples: ['partnerstack customers get <key>'],
  inputSchema: z.object({
    key: z.string().describe('Customer key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/customers/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(customersGet, input, client),
};

const customersCreate: CommandDefinition = {
  name: 'customers_create',
  group: 'customers',
  subcommand: 'create',
  description: 'Create a new customer and attribute them to a partner.',
  examples: [
    'partnerstack customers create --customer-key "cus_123" --partner-key "par_abc" --email "user@example.com"',
  ],
  inputSchema: z.object({
    customer_key: z.string().max(255).describe('External customer key (your system ID)'),
    partner_key: z.string().describe('Partner key to attribute this customer to'),
    email: z.string().email().max(255).describe('Customer email address'),
    name: z.string().max(100).optional().describe('Customer name'),
    provider_key: z.string().max(255).optional().describe('Payment provider key (e.g., Stripe customer ID)'),
  }),
  cliMappings: {
    options: [
      { field: 'customer_key', flags: '--customer-key <key>', description: 'Your external customer key' },
      { field: 'partner_key', flags: '--partner-key <key>', description: 'Partner key to attribute customer to' },
      { field: 'email', flags: '--email <email>', description: 'Customer email' },
      { field: 'name', flags: '--name <name>', description: 'Customer name' },
      { field: 'provider_key', flags: '--provider-key <key>', description: 'Payment provider customer ID' },
    ],
  },
  endpoint: { method: 'POST', path: '/customers' },
  fieldMappings: {
    customer_key: 'body',
    partner_key: 'body',
    email: 'body',
    name: 'body',
    provider_key: 'body',
  },
  handler: (input, client) => executeCommand(customersCreate, input, client),
};

const customersUpdate: CommandDefinition = {
  name: 'customers_update',
  group: 'customers',
  subcommand: 'update',
  description: 'Update an existing customer.',
  examples: ['partnerstack customers update <key> --email new@example.com'],
  inputSchema: z.object({
    key: z.string().describe('Customer key'),
    email: z.string().email().optional().describe('New email address'),
    name: z.string().optional().describe('New name'),
    provider_key: z.string().optional().describe('New payment provider key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'email', flags: '--email <email>', description: 'New email address' },
      { field: 'name', flags: '--name <name>', description: 'New name' },
      { field: 'provider_key', flags: '--provider-key <key>', description: 'New payment provider key' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/customers/{key}' },
  fieldMappings: { key: 'path', email: 'body', name: 'body', provider_key: 'body' },
  handler: (input, client) => executeCommand(customersUpdate, input, client),
};

const customersDelete: CommandDefinition = {
  name: 'customers_delete',
  group: 'customers',
  subcommand: 'delete',
  description: 'Archive/delete a customer.',
  examples: ['partnerstack customers delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Customer key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/customers/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(customersDelete, input, client),
};

export const allCustomersCommands: CommandDefinition[] = [
  customersList,
  customersGet,
  customersCreate,
  customersUpdate,
  customersDelete,
];
