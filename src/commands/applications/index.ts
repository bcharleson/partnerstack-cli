import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';
import { executeCommand } from '../../core/handler.js';

const applicationsCreate: CommandDefinition = {
  name: 'applications_create',
  group: 'applications',
  subcommand: 'create',
  description: 'Submit a partner application to a program group.',
  examples: [
    'partnerstack applications create --group-slug "partners" --first-name "Jane" --last-name "Doe" --email "jane@example.com" --business-name "Acme Inc"',
  ],
  inputSchema: z.object({
    group_slug: z.string().describe('The group slug to apply to'),
    first_name: z.string().describe('Applicant first name'),
    last_name: z.string().describe('Applicant last name'),
    email: z.string().email().describe('Applicant email address'),
    business_name: z.string().describe('Applicant business name'),
  }),
  cliMappings: {
    options: [
      { field: 'group_slug', flags: '--group-slug <slug>', description: 'Group slug to apply to' },
      { field: 'first_name', flags: '--first-name <name>', description: 'First name' },
      { field: 'last_name', flags: '--last-name <name>', description: 'Last name' },
      { field: 'email', flags: '--email <email>', description: 'Email address' },
      { field: 'business_name', flags: '--business-name <name>', description: 'Business name' },
    ],
  },
  endpoint: { method: 'POST', path: '/applications' },
  fieldMappings: { group_slug: 'body' },
  handler: async (input, client) => {
    return client.post('/applications', {
      group_slug: input.group_slug,
      meta: {
        first_name: input.first_name,
        last_name: input.last_name,
        email: input.email,
        business_name: input.business_name,
      },
    });
  },
};

export const allApplicationsCommands: CommandDefinition[] = [applicationsCreate];
