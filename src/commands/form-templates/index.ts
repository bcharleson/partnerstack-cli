import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const formTemplatesList: CommandDefinition = {
  name: 'form_templates_list',
  group: 'form-templates',
  subcommand: 'list',
  description: 'List all available partner application form templates.',
  examples: ['partnerstack form-templates list'],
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
  endpoint: { method: 'GET', path: '/form-templates' },
  fieldMappings: { limit: 'query', startingAfter: 'query', endingBefore: 'query' },
  handler: (input, client) => executeCommand(formTemplatesList, input, client),
};

export const allFormTemplatesCommands: CommandDefinition[] = [formTemplatesList];
