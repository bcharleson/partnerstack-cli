# Claude Code Instructions — PartnerStack CLI

## Project Overview

JSON-first CLI and MCP server for the PartnerStack API v2. 44 commands across 15 groups.

**Dual interface, single codebase** — every API endpoint is defined once as a `CommandDefinition` that simultaneously powers:
- A CLI subcommand via Commander.js
- An MCP tool via `@modelcontextprotocol/sdk`

## Architecture — CommandDefinition Pattern

Every command is a typed `CommandDefinition` object. Adding a new command means creating one object — no separate CLI and MCP code:

```typescript
const exampleCommand: CommandDefinition = {
  name: 'group_subcommand',       // MCP tool name
  group: 'group',                  // CLI group (e.g., `partnerstack group ...`)
  subcommand: 'subcommand',        // CLI subcommand
  description: 'What it does',    // Shown in --help AND MCP tool description
  inputSchema: z.object({ ... }), // Zod: validates CLI + MCP input
  cliMappings: { ... },            // Maps Zod fields → CLI args/options
  endpoint: { method: 'GET', path: '/resource/{key}' },
  fieldMappings: { key: 'path', limit: 'query', name: 'body' },
  handler: (input, client) => executeCommand(exampleCommand, input, client),
};
```

## Key Files

| File | Purpose |
|---|---|
| `src/core/types.ts` | `CommandDefinition`, `PartnerStackClient` interface, `PartnerStackPaginatedResponse`, `PartnerStackConfig`, `GlobalOptions` |
| `src/core/client.ts` | HTTP client. **CRITICAL: auto-unwraps `{ status, message, data }` envelope. Handlers never see the envelope.** |
| `src/core/handler.ts` | `executeCommand()` — builds HTTP from CommandDefinition. Converts camelCase fields to snake_case for query params. DELETE returns `{ status: 'deleted', key }`. |
| `src/core/auth.ts` | `resolveCredentials()` — flag → env → config file. Returns `{ publicKey, secretKey }` |
| `src/core/config.ts` | `~/.partnerstack-cli/config.json` — stores `{ api_key, secret_key }` |
| `src/core/output.ts` | `output()` — JSON stdout. For paginated responses, unwraps `items` array for `--fields` |
| `src/core/errors.ts` | `PartnerStackError` hierarchy. `formatError()` for consistent error output |
| `src/mcp/server.ts` | McpServer — iterates `allCommands`, registers each as MCP tool |
| `src/commands/index.ts` | `allCommands` array + `registerAllCommands()` + `registerCommand()` |

## Directory Structure

```
src/
├── index.ts          # CLI entry — Commander.js
├── mcp.ts            # MCP entry — starts MCP server
├── core/             # Shared infrastructure
├── mcp/server.ts     # MCP server registration
└── commands/
    ├── index.ts      # Registry
    ├── auth/         # login, logout, status
    ├── mcp/          # mcp (starts server from CLI)
    ├── partnerships/ # list, get, update, delete, add-member, tag
    ├── customers/    # list, get, create, update, delete
    ├── leads/        # list, get, create, update, delete, convert
    ├── deals/        # list, get, create, update, delete, convert
    ├── transactions/ # list, create, delete
    ├── actions/      # list, create, delete
    ├── rewards/      # list, create
    ├── groups/       # list
    ├── links/        # list
    ├── applications/ # create
    ├── form-templates/ # list
    ├── webhooks/     # list, get, create, update, delete
    ├── stats/        # export
    ├── marketplace/  # list-programs, get-program
    └── payouts/      # list
```

## PartnerStack API Specifics

**Base URL:** `https://api.partnerstack.com/api/v2`
**Auth:** HTTP Basic Auth — `Authorization: Basic base64(publicKey:secretKey)`. Requires `PARTNERSTACK_API_KEY` (pk_*) + `PARTNERSTACK_SECRET_KEY` (sk_*)

**Response envelope (auto-unwrapped by client.ts):**
```json
{ "status": 200, "message": "OK", "data": { ... } }
```
Handlers receive the unwrapped `data` value directly.

**List response shape (after unwrapping):**
```json
{ "items": [...], "has_more": false, "total": 100 }
```

**Pagination:** `starting_after` (cursor = `key` of last item), `ending_before`, `limit` 1-250
**Timestamps:** Epoch milliseconds (integers, not ISO strings)
**Resource IDs:** Always `key` field (never `id`)
**DELETE:** May return 204 (undefined) — handler normalizes to `{ status: 'deleted', key }`
**Errors:** `{ error?: string, message?: string }` — parsing checks `error` then `message`

## Tech Stack

- **Commander.js** v14 — CLI framework
- **Zod** v4 — schema validation (shared between CLI and MCP)
- **@modelcontextprotocol/sdk** v1.27+ — MCP server
- **tsup** — bundler (ESM output, Node 18 target)
- **tsx** — dev/typecheck runner
- **vitest** — testing

## Development Commands

```bash
npm run dev        # Run CLI in dev mode (tsx)
npm run build      # Build to dist/ (tsup)
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run test       # Run tests (vitest)
```

## Adding New Commands

1. Find the correct command group file in `src/commands/<group>/index.ts`
2. Define a new `CommandDefinition` object
3. Add it to the group's exported array
4. It automatically appears in both CLI and MCP — no other changes needed

**camelCase in schemas, snake_case to API:**
Zod field names use camelCase (`startingAfter`). `handler.ts` converts query param names to snake_case automatically (`starting_after`). Body fields use snake_case directly (matching the API).

**Custom handlers (when `executeCommand()` isn't enough):**
```typescript
handler: async (input, client) => {
  // Build request manually when path param + complex body are both needed
  const { key, ...rest } = input;
  return client.post(`/resource/${encodeURIComponent(key)}/action`, rest);
},
```

## Important Conventions

- **NO bodyWrapper** on any PartnerStack command — bodies are flat
- **`key` not `id`** in all path templates and CLI args
- **`startingAfter`** (camelCase in schema) → `starting_after` (snake_case to API) via handler.ts
- **client.request() returns unwrapped data** — handlers never access `.data.items`
- **output.ts checks `obj.items`** for paginated field unwrapping (not `obj.results`)
- **All output is JSON to stdout** — errors to stderr with exit code 1
- **`@inquirer/prompts`** is marked as `external` in tsup.config.ts — dynamic import only
- **form-templates group** has a hyphen (CLI) but MCP tool name uses underscore: `form_templates_list`

## Do Not

- Do not add bodyWrapper to PartnerStack commands
- Do not use `id` as a path param — always `key`
- Do not access `response.data` in handlers — the client unwraps it automatically
- Do not parse timestamps — return them as epoch ms integers
- Do not add HubSpot-style `after` pagination — PartnerStack uses `starting_after`
- Do not put camelCase field names in fieldMappings for query params without letting handler.ts convert them (it does this automatically)
