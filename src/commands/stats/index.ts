import { z } from 'zod';
import type { CommandDefinition } from '../../core/types.js';

const statsExport: CommandDefinition = {
  name: 'stats_export',
  group: 'stats',
  subcommand: 'export',
  description: 'Export a custom vendor report. The report is emailed and may take up to 30 minutes.',
  examples: [
    'partnerstack stats export --report-key <vendor_report_configuration_key>',
  ],
  inputSchema: z.object({
    reportKey: z.string().describe('Vendor report configuration key'),
  }),
  cliMappings: {
    options: [
      { field: 'reportKey', flags: '--report-key <key>', description: 'Vendor report configuration key' },
    ],
  },
  endpoint: { method: 'POST', path: '/vendor_report_export/{reportKey}' },
  fieldMappings: { reportKey: 'path' },
  handler: async (input, client) => {
    const result = await client.post<Record<string, unknown> | undefined>(
      `/vendor_report_export/${encodeURIComponent(input.reportKey as string)}`,
    );
    return {
      ...(result ?? {}),
      note: 'Report queued for email delivery. Check your inbox — delivery may take up to 30 minutes.',
    };
  },
};

export const allStatsCommands: CommandDefinition[] = [statsExport];
