import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const paginationOptions = {
  options: [
    { field: 'limit', flags: '-l, --limit <number>', description: 'Items per page (1-250, default 25)' },
    { field: 'startingAfter', flags: '--starting-after <cursor>', description: 'Cursor for next page (use key of last item)' },
    { field: 'endingBefore', flags: '--ending-before <cursor>', description: 'Cursor for previous page' },
  ],
};

const paginationSchema = {
  limit: z.coerce.number().min(1).max(250).default(25).optional(),
  startingAfter: z.string().optional().describe('Pagination cursor — key of the last item from previous page'),
  endingBefore: z.string().optional().describe('Pagination cursor for previous page'),
};

const paginationMappings = {
  limit: 'query' as const,
  startingAfter: 'query' as const,
  endingBefore: 'query' as const,
};

const partnershipsList: CommandDefinition = {
  name: 'partnerships_list',
  group: 'partnerships',
  subcommand: 'list',
  description: 'List all partnerships in your PartnerStack program.',
  examples: [
    'partnerstack partnerships list',
    'partnerstack partnerships list --limit 50',
    'partnerstack partnerships list --starting-after <cursor>',
  ],
  inputSchema: z.object({
    ...paginationSchema,
    minCreated: z.coerce.number().optional().describe('Filter: min created timestamp (epoch ms)'),
    maxCreated: z.coerce.number().optional().describe('Filter: max created timestamp (epoch ms)'),
    minUpdated: z.coerce.number().optional().describe('Filter: min updated timestamp (epoch ms)'),
    maxUpdated: z.coerce.number().optional().describe('Filter: max updated timestamp (epoch ms)'),
  }),
  cliMappings: {
    options: [
      ...paginationOptions.options,
      { field: 'minCreated', flags: '--min-created <timestamp>', description: 'Min created timestamp (epoch ms)' },
      { field: 'maxCreated', flags: '--max-created <timestamp>', description: 'Max created timestamp (epoch ms)' },
      { field: 'minUpdated', flags: '--min-updated <timestamp>', description: 'Min updated timestamp (epoch ms)' },
      { field: 'maxUpdated', flags: '--max-updated <timestamp>', description: 'Max updated timestamp (epoch ms)' },
    ],
  },
  endpoint: { method: 'GET', path: '/partnerships' },
  fieldMappings: {
    ...paginationMappings,
    minCreated: 'query',
    maxCreated: 'query',
    minUpdated: 'query',
    maxUpdated: 'query',
  },
  handler: (input, client) => executeCommand(partnershipsList, input, client),
};

const partnershipsGet: CommandDefinition = {
  name: 'partnerships_get',
  group: 'partnerships',
  subcommand: 'get',
  description: 'Retrieve a single partnership by its key.',
  examples: ['partnerstack partnerships get <key>'],
  inputSchema: z.object({
    key: z.string().describe('Partnership key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'GET', path: '/partnerships/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(partnershipsGet, input, client),
};

const partnershipsUpdate: CommandDefinition = {
  name: 'partnerships_update',
  group: 'partnerships',
  subcommand: 'update',
  description: 'Update a partnership.',
  examples: ['partnerstack partnerships update <key> --status active'],
  inputSchema: z.object({
    key: z.string().describe('Partnership key'),
    status: z.string().optional().describe('Partnership status'),
    group_key: z.string().optional().describe('Group key to move partnership to'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'status', flags: '--status <status>', description: 'Partnership status' },
      { field: 'group_key', flags: '--group-key <key>', description: 'Group key to assign partnership to' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/partnerships/{key}' },
  fieldMappings: { key: 'path', status: 'body', group_key: 'body' },
  handler: (input, client) => executeCommand(partnershipsUpdate, input, client),
};

const partnershipsDelete: CommandDefinition = {
  name: 'partnerships_delete',
  group: 'partnerships',
  subcommand: 'delete',
  description: 'Archive/delete a partnership.',
  examples: ['partnerstack partnerships delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Partnership key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/partnerships/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(partnershipsDelete, input, client),
};

const partnershipsAddMember: CommandDefinition = {
  name: 'partnerships_add_member',
  group: 'partnerships',
  subcommand: 'add-member',
  description: 'Invite a member to a partnership.',
  examples: ['partnerstack partnerships add-member <key> --email partner@example.com --name "Jane Doe"'],
  inputSchema: z.object({
    key: z.string().describe('Partnership key'),
    email: z.string().email().describe('Email of the member to invite'),
    name: z.string().optional().describe('Name of the member'),
    role: z.string().optional().describe('Role to assign to the member'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'email', flags: '--email <email>', description: 'Email of the member to invite' },
      { field: 'name', flags: '--name <name>', description: 'Name of the member' },
      { field: 'role', flags: '--role <role>', description: 'Role to assign' },
    ],
  },
  endpoint: { method: 'POST', path: '/partnerships/{key}/members' },
  fieldMappings: { key: 'path', email: 'body', name: 'body', role: 'body' },
  handler: (input, client) => executeCommand(partnershipsAddMember, input, client),
};

const partnershipsTag: CommandDefinition = {
  name: 'partnerships_tag',
  group: 'partnerships',
  subcommand: 'tag',
  description: 'Update tags on a partnership (replaces all existing tags).',
  examples: ['partnerstack partnerships tag <key> --tags "vip,enterprise"'],
  inputSchema: z.object({
    key: z.string().describe('Partnership key'),
    tags: z.string().describe('Comma-separated list of tags to set'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
    options: [
      { field: 'tags', flags: '--tags <tags>', description: 'Comma-separated list of tags' },
    ],
  },
  endpoint: { method: 'PATCH', path: '/partnerships/{key}/tags' },
  fieldMappings: { key: 'path' },
  handler: async (input, client) => {
    const tags = (input.tags as string).split(',').map((t: string) => t.trim()).filter(Boolean);
    return client.patch(`/partnerships/${encodeURIComponent(input.key as string)}/tags`, { tags });
  },
};

export const allPartnershipsCommands: CommandDefinition[] = [
  partnershipsList,
  partnershipsGet,
  partnershipsUpdate,
  partnershipsDelete,
  partnershipsAddMember,
  partnershipsTag,
];
