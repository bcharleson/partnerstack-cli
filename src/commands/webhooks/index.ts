import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const webhooksList: CommandDefinition = {
  name: 'webhooks_list',
  group: 'webhooks',
  subcommand: 'list',
  description: 'List all configured webhooks.',
  examples: ['partnerstack webhooks list'],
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
  endpoint: { method: 'GET', path: '/webhooks' },
  fieldMappings: { limit: 'query', startingAfter: 'query', endingBefore: 'query' },
  handler: (input, client) => executeCommand(webhooksList, input, client),
};

const webhooksGet: CommandDefinition = {
  name: 'webhooks_get',
  group: 'webhooks',
  subcommand: 'get',
  description: 'Retrieve a single webhook by key.',
  examples: ['partnerstack webhooks get <key>'],
  inputSchema: z.object({
    key: z.string().describe('Webhook key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/webhooks/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(webhooksGet, input, client),
};

const webhooksCreate: CommandDefinition = {
  name: 'webhooks_create',
  group: 'webhooks',
  subcommand: 'create',
  description: 'Create a new webhook endpoint.',
  examples: [
    'partnerstack webhooks create --url "https://example.com/webhook" --event "partnership.created"',
  ],
  inputSchema: z.object({
    url: z.string().url().describe('The webhook endpoint URL'),
    event: z.string().describe('Event type to subscribe to (e.g., partnership.created)'),
    secret: z.string().optional().describe('Secret for webhook signature verification'),
  }),
  cliMappings: {
    options: [
      { field: 'url', flags: '--url <url>', description: 'Webhook endpoint URL' },
      { field: 'event', flags: '--event <event>', description: 'Event type to subscribe to' },
      { field: 'secret', flags: '--secret <secret>', description: 'Webhook signing secret' },
    ],
  },
  endpoint: { method: 'POST', path: '/webhooks' },
  fieldMappings: { url: 'body', event: 'body', secret: 'body' },
  handler: (input, client) => executeCommand(webhooksCreate, input, client),
};

const webhooksUpdate: CommandDefinition = {
  name: 'webhooks_update',
  group: 'webhooks',
  subcommand: 'update',
  description: 'Update an existing webhook.',
  examples: ['partnerstack webhooks update <key> --url "https://new.example.com/webhook"'],
  inputSchema: z.object({
    key: z.string().describe('Webhook key'),
    url: z.string().url().optional().describe('New endpoint URL'),
    event: z.string().optional().describe('New event type'),
    secret: z.string().optional().describe('New signing secret'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'url', flags: '--url <url>', description: 'New endpoint URL' },
      { field: 'event', flags: '--event <event>', description: 'New event type' },
      { field: 'secret', flags: '--secret <secret>', description: 'New signing secret' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/webhooks/{key}' },
  fieldMappings: { key: 'path', url: 'body', event: 'body', secret: 'body' },
  handler: (input, client) => executeCommand(webhooksUpdate, input, client),
};

const webhooksDelete: CommandDefinition = {
  name: 'webhooks_delete',
  group: 'webhooks',
  subcommand: 'delete',
  description: 'Delete a webhook.',
  examples: ['partnerstack webhooks delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Webhook key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/webhooks/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(webhooksDelete, input, client),
};

export const allWebhooksCommands: CommandDefinition[] = [
  webhooksList,
  webhooksGet,
  webhooksCreate,
  webhooksUpdate,
  webhooksDelete,
];
