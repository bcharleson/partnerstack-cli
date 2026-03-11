import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const leadsList: CommandDefinition = {
  name: 'leads_list',
  group: 'leads',
  subcommand: 'list',
  description: 'List all leads in your PartnerStack program.',
  examples: [
    'partnerstack leads list',
    'partnerstack leads list --limit 50 --partnership-key <key>',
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
    partnerKey: z.string().optional().describe('Filter by partner key'),
    orderBy: z.string().optional().describe('Sort order (e.g., created_at or -created_at)'),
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
      { field: 'partnerKey', flags: '--partner-key <key>', description: 'Filter by partner' },
      { field: 'orderBy', flags: '--order-by <order>', description: 'Sort order' },
    ],
  },
  endpoint: { method: 'GET', path: '/leads' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    minCreated: 'query',
    maxCreated: 'query',
    minUpdated: 'query',
    maxUpdated: 'query',
    partnershipKey: 'query',
    partnerKey: 'query',
    orderBy: 'query',
  },
  handler: (input, client) => executeCommand(leadsList, input, client),
};

const leadsGet: CommandDefinition = {
  name: 'leads_get',
  group: 'leads',
  subcommand: 'get',
  description: 'Retrieve a single lead by key.',
  examples: ['partnerstack leads get <key>'],
  inputSchema: z.object({
    key: z.string().describe('Lead key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/leads/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(leadsGet, input, client),
};

const leadsCreate: CommandDefinition = {
  name: 'leads_create',
  group: 'leads',
  subcommand: 'create',
  description: 'Create a new lead attributed to a partner.',
  examples: [
    'partnerstack leads create --partnership-key <key> --email "lead@example.com" --name "John Doe"',
  ],
  inputSchema: z.object({
    partnership_key: z.string().describe('Partnership key to attribute this lead to'),
    email: z.string().email().describe('Lead email address'),
    name: z.string().optional().describe('Lead full name'),
    phone: z.string().optional().describe('Lead phone number'),
    company: z.string().optional().describe('Lead company name'),
  }),
  cliMappings: {
    options: [
      { field: 'partnership_key', flags: '--partnership-key <key>', description: 'Partnership to attribute lead to' },
      { field: 'email', flags: '--email <email>', description: 'Lead email' },
      { field: 'name', flags: '--name <name>', description: 'Lead name' },
      { field: 'phone', flags: '--phone <phone>', description: 'Lead phone' },
      { field: 'company', flags: '--company <company>', description: 'Lead company' },
    ],
  },
  endpoint: { method: 'POST', path: '/leads' },
  fieldMappings: {
    partnership_key: 'body',
    email: 'body',
    name: 'body',
    phone: 'body',
    company: 'body',
  },
  handler: (input, client) => executeCommand(leadsCreate, input, client),
};

const leadsUpdate: CommandDefinition = {
  name: 'leads_update',
  group: 'leads',
  subcommand: 'update',
  description: 'Update an existing lead.',
  examples: ['partnerstack leads update <key> --name "Jane Smith"'],
  inputSchema: z.object({
    key: z.string().describe('Lead key'),
    email: z.string().email().optional().describe('New email address'),
    name: z.string().optional().describe('New name'),
    phone: z.string().optional().describe('New phone number'),
    company: z.string().optional().describe('New company name'),
    status: z.string().optional().describe('Lead status'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'email', flags: '--email <email>', description: 'New email' },
      { field: 'name', flags: '--name <name>', description: 'New name' },
      { field: 'phone', flags: '--phone <phone>', description: 'New phone' },
      { field: 'company', flags: '--company <company>', description: 'New company' },
      { field: 'status', flags: '--status <status>', description: 'Lead status' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/leads/{key}' },
  fieldMappings: { key: 'path', email: 'body', name: 'body', phone: 'body', company: 'body', status: 'body' },
  handler: (input, client) => executeCommand(leadsUpdate, input, client),
};

const leadsDelete: CommandDefinition = {
  name: 'leads_delete',
  group: 'leads',
  subcommand: 'delete',
  description: 'Archive/delete a lead.',
  examples: ['partnerstack leads delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Lead key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/leads/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(leadsDelete, input, client),
};

const leadsConvert: CommandDefinition = {
  name: 'leads_convert',
  group: 'leads',
  subcommand: 'convert',
  description: 'Convert a lead to a customer.',
  examples: ['partnerstack leads convert <key> --customer-key "cus_123"'],
  inputSchema: z.object({
    key: z.string().describe('Lead key'),
    customer_key: z.string().optional().describe('External customer key to assign'),
    email: z.string().email().optional().describe('Customer email (if different from lead)'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'customer_key', flags: '--customer-key <key>', description: 'External customer key' },
      { field: 'email', flags: '--email <email>', description: 'Customer email override' },
    ],
  },
  endpoint: { method: 'POST', path: '/leads/{key}/convert' },
  fieldMappings: { key: 'path' },
  handler: async (input, client) => {
    const { key, ...body } = input;
    const bodyPayload = Object.fromEntries(Object.entries(body).filter(([, v]) => v !== undefined));
    return client.post(`/leads/${encodeURIComponent(key as string)}/convert`, Object.keys(bodyPayload).length ? bodyPayload : undefined);
  },
};

export const allLeadsCommands: CommandDefinition[] = [
  leadsList,
  leadsGet,
  leadsCreate,
  leadsUpdate,
  leadsDelete,
  leadsConvert,
];
