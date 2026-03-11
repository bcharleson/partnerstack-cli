import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const transactionsList: CommandDefinition = {
  name: 'transactions_list',
  group: 'transactions',
  subcommand: 'list',
  description: 'List all transactions. Amounts are in cents.',
  examples: [
    'partnerstack transactions list',
    'partnerstack transactions list --limit 50 --order-by -created_at',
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
  endpoint: { method: 'GET', path: '/transactions' },
  fieldMappings: {
    limit: 'query',
    startingAfter: 'query',
    endingBefore: 'query',
    minCreated: 'query',
    maxCreated: 'query',
    orderBy: 'query',
  },
  handler: (input, client) => executeCommand(transactionsList, input, client),
};

const transactionsCreate: CommandDefinition = {
  name: 'transactions_create',
  group: 'transactions',
  subcommand: 'create',
  description: 'Record a transaction to trigger commission calculations. Amount in cents.',
  examples: [
    'partnerstack transactions create --customer-key "cus_123" --amount 9900 --currency USD',
    'partnerstack transactions create --customer-email "user@example.com" --amount 4900',
  ],
  inputSchema: z.object({
    customer_key: z.string().optional().describe('Internal PartnerStack customer key (mutually exclusive with customer_external_key and customer_email)'),
    customer_external_key: z.string().optional().describe('Your external customer key'),
    customer_email: z.string().email().optional().describe('Customer email'),
    amount: z.coerce.number().describe('Transaction amount in cents'),
    currency: z.string().default('USD').optional().describe('Currency code (default: USD)'),
    product_key: z.string().optional().describe('Product key'),
    category_key: z.string().optional().describe('Category key'),
  }),
  cliMappings: {
    options: [
      { field: 'customer_key', flags: '--customer-key <key>', description: 'PartnerStack customer key' },
      { field: 'customer_external_key', flags: '--customer-external-key <key>', description: 'External customer key' },
      { field: 'customer_email', flags: '--customer-email <email>', description: 'Customer email' },
      { field: 'amount', flags: '--amount <cents>', description: 'Amount in cents (e.g., 9900 = $99)' },
      { field: 'currency', flags: '--currency <code>', description: 'Currency code (default: USD)' },
      { field: 'product_key', flags: '--product-key <key>', description: 'Product key' },
      { field: 'category_key', flags: '--category-key <key>', description: 'Category key' },
    ],
  },
  endpoint: { method: 'POST', path: '/transactions' },
  fieldMappings: {
    customer_key: 'body',
    customer_external_key: 'body',
    customer_email: 'body',
    amount: 'body',
    currency: 'body',
    product_key: 'body',
    category_key: 'body',
  },
  handler: (input, client) => executeCommand(transactionsCreate, input, client),
};

const transactionsDelete: CommandDefinition = {
  name: 'transactions_delete',
  group: 'transactions',
  subcommand: 'delete',
  description: 'Delete/reverse a transaction.',
  examples: ['partnerstack transactions delete <key>'],
  inputSchema: z.object({
    key: z.string().describe('Transaction key'),
  }),
  cliMappings: {
    args: [{ field: 'key', name: 'key', required: true }],
  },
  endpoint: { method: 'DELETE', path: '/transactions/{key}' },
  fieldMappings: { key: 'path' },
  handler: (input, client) => executeCommand(transactionsDelete, input, client),
};

export const allTransactionsCommands: CommandDefinition[] = [
  transactionsList,
  transactionsCreate,
  transactionsDelete,
];
