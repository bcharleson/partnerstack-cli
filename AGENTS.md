# AI Agent Guide — PartnerStack CLI

## Quick Start

```bash
# Install
npm install -g partnerstack-cli

# Authenticate (PartnerStack requires BOTH a public key and secret key)
export PARTNERSTACK_API_KEY="pk_live_..."
export PARTNERSTACK_SECRET_KEY="sk_live_..."

# Or use the login command
partnerstack login --api-key "pk_live_..." --secret-key "sk_live_..."

# Verify
partnerstack status

# First command
partnerstack partnerships list --pretty
```

## Authentication

PartnerStack uses HTTP Basic Auth with your **public key** (`pk_*`) as the username and **secret key** (`sk_*`) as the password. Both keys are required for every API call.

**Priority order (per key):** `--api-key` / `--secret-key` flags → `PARTNERSTACK_API_KEY` / `PARTNERSTACK_SECRET_KEY` env vars → `~/.partnerstack-cli/config.json`

For agents, always use environment variables:
```bash
export PARTNERSTACK_API_KEY="pk_live_..."
export PARTNERSTACK_SECRET_KEY="sk_live_..."
```

Get your API keys: Partner Dashboard → Settings → API → Reveal Public Key / Reveal Secret Key

## Output Format

All output is JSON to stdout. Errors go to stderr. Exit code 1 on failure.

```bash
# Compact JSON (default, best for agents)
partnerstack partnerships list

# Pretty-printed JSON (human readable)
partnerstack partnerships list --pretty

# Filter to specific fields
partnerstack customers list --fields "key,email,partnership_key"

# Nested field access
partnerstack transactions list --fields "key,amount,company.name"

# Suppress output (exit code only)
partnerstack partnerships delete <key> --quiet
```

**Paginated list response shape:**
```json
{ "items": [...], "has_more": false, "total": 100 }
```

**Single item response shape:**
```json
{ "key": "...", "created_at": 1234567890000, "..." }
```

## Pagination

PartnerStack uses cursor-based pagination. The cursor is the `key` of the last item.

```bash
# Page 1
partnerstack customers list --limit 25

# Page 2: use key of last item from page 1 as cursor
partnerstack customers list --limit 25 --starting-after <last-item-key>

# Stop when has_more is false
```

**Timestamps are epoch milliseconds.** Divide by 1000 for Unix seconds.

## All Command Groups & Subcommands

### partnerships (6 commands)
```bash
partnerstack partnerships list [--limit N] [--starting-after <cursor>] [--min-created <ms>] [--max-created <ms>]
partnerstack partnerships get <key>
partnerstack partnerships update <key> [--status <status>] [--group-key <key>]
partnerstack partnerships delete <key>
partnerstack partnerships add-member <key> --email <email> [--name <name>] [--role <role>]
partnerstack partnerships tag <key> --tags "tag1,tag2,tag3"
```

### customers (5 commands)
```bash
partnerstack customers list [--limit N] [--starting-after <cursor>] [--order-by created_at|-created_at]
partnerstack customers get <key>
partnerstack customers create --customer-key <ext-key> --partner-key <key> --email <email> [--name <name>] [--provider-key <stripe-id>]
partnerstack customers update <key> [--email <email>] [--name <name>] [--provider-key <key>]
partnerstack customers delete <key>
```

### leads (6 commands)
```bash
partnerstack leads list [--limit N] [--starting-after <cursor>] [--partnership-key <key>] [--partner-key <key>]
partnerstack leads get <key>
partnerstack leads create --partnership-key <key> --email <email> [--name <name>] [--phone <phone>] [--company <name>]
partnerstack leads update <key> [--email <email>] [--name <name>] [--status <status>]
partnerstack leads delete <key>
partnerstack leads convert <key> [--customer-key <ext-key>] [--email <email>]
```

### deals (6 commands)
```bash
partnerstack deals list [--limit N] [--starting-after <cursor>] [--partnership-key <key>]
partnerstack deals get <key>
partnerstack deals create --partnership-key <key> --name <name> [--value <cents>] [--currency USD] [--stage <stage>]
partnerstack deals update <key> [--name <name>] [--value <cents>] [--stage <stage>] [--close-date <ms>]
partnerstack deals delete <key>
partnerstack deals convert <key> [--customer-key <ext-key>]
```

### transactions (3 commands)
```bash
partnerstack transactions list [--limit N] [--starting-after <cursor>] [--order-by created_at|-created_at]
partnerstack transactions create --amount <cents> [--customer-key <key>] [--customer-email <email>] [--customer-external-key <key>] [--currency USD]
partnerstack transactions delete <key>
```

### actions (3 commands)
```bash
partnerstack actions list [--limit N] [--starting-after <cursor>]
partnerstack actions create --partnership-key <key> --action-type <type> [--meta '{"key":"value"}']
partnerstack actions delete <key>
```

### rewards (2 commands)
```bash
partnerstack rewards list [--limit N] [--starting-after <cursor>]
partnerstack rewards create --partnership-key <key> --amount <cents> [--currency USD] [--description <text>]
```

### groups (1 command)
```bash
partnerstack groups list [--limit N] [--starting-after <cursor>]
```

### links (1 command)
```bash
partnerstack links list <partnership-key> [--limit N] [--starting-after <cursor>]
```

### applications (1 command)
```bash
partnerstack applications create --group-slug <slug> --first-name <name> --last-name <name> --email <email> --business-name <name>
```

### form-templates (1 command)
```bash
partnerstack form-templates list [--limit N] [--starting-after <cursor>]
```

### webhooks (5 commands)
```bash
partnerstack webhooks list [--limit N] [--starting-after <cursor>]
partnerstack webhooks get <key>
partnerstack webhooks create --url <url> --event <event-type> [--secret <secret>]
partnerstack webhooks update <key> [--url <url>] [--event <event>] [--secret <secret>]
partnerstack webhooks delete <key>
```

### stats (1 command)
```bash
partnerstack stats export --report-key <vendor_report_configuration_key>
# Note: report is emailed, may take up to 30 minutes
```

### marketplace (2 commands) — Partner API
```bash
partnerstack marketplace list-programs [--limit N] [--starting-after <cursor>] [--category <category>]
partnerstack marketplace get-program <key>
```

### payouts (1 command) — Partner API
```bash
partnerstack payouts list [--limit N] [--starting-after <cursor>] [--order-by created_at|-created_at]
# Amounts in cents. Status: new, pending, successful, failed
```

## Common Workflows

### Find all partners and their referral links
```bash
# List all partnerships
partnerstack partnerships list --limit 100 --fields "key,name"

# Get links for a specific partnership (pass the partnership's key field)
partnerstack links list <partnership-key>
```

### Attribute a new customer to a partner
```bash
# 1. Find the partnership
partnerstack partnerships list --fields "key,name"

# 2. Create the customer with attribution
partnerstack customers create \
  --customer-key "your-system-user-id" \
  --partner-key <partnership-key> \
  --email "customer@example.com" \
  --name "Customer Name" \
  --provider-key "cus_stripe123"
```

### Record a transaction for commission
```bash
# Record by customer email (simplest)
partnerstack transactions create \
  --customer-email "customer@example.com" \
  --amount 9900 \
  --currency USD

# Record by PartnerStack customer key
partnerstack transactions create \
  --customer-key <ps-customer-key> \
  --amount 9900
```

### Convert a lead to customer
```bash
# 1. Create lead
partnerstack leads create \
  --partnership-key <key> \
  --email "prospect@example.com" \
  --name "Jane Prospect"

# 2. Convert when they sign up
partnerstack leads convert <lead-key> --customer-key "my-user-id-123"
```

### Set up a webhook for partnership events
```bash
partnerstack webhooks create \
  --url "https://yourapp.com/webhooks/partnerstack" \
  --event "partnership.created" \
  --secret "your-signing-secret"
```

### Browse marketplace programs (as a partner)
```bash
# Browse all programs
partnerstack marketplace list-programs --limit 50

# Filter by category
partnerstack marketplace list-programs --category "saas"

# Get details on a specific program
partnerstack marketplace get-program <program-key>
```

### Reward a partner manually
```bash
partnerstack rewards create \
  --partnership-key <key> \
  --amount 5000 \
  --currency USD \
  --description "Q4 bonus reward"
```

## MCP Configuration

Add to your MCP config file (e.g., `~/.claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "partnerstack": {
      "command": "npx",
      "args": ["-y", "partnerstack-cli", "mcp"],
      "env": {
        "PARTNERSTACK_API_KEY": "pk_live_...",
        "PARTNERSTACK_SECRET_KEY": "sk_live_..."
      }
    }
  }
}
```

## All MCP Tool Names (44 tools)

```
partnerships_list, partnerships_get, partnerships_update, partnerships_delete,
partnerships_add_member, partnerships_tag,
customers_list, customers_get, customers_create, customers_update, customers_delete,
leads_list, leads_get, leads_create, leads_update, leads_delete, leads_convert,
deals_list, deals_get, deals_create, deals_update, deals_delete, deals_convert,
transactions_list, transactions_create, transactions_delete,
actions_list, actions_create, actions_delete,
rewards_list, rewards_create,
groups_list,
links_list,
applications_create,
form_templates_list,
webhooks_list, webhooks_get, webhooks_create, webhooks_update, webhooks_delete,
stats_export,
marketplace_list_programs, marketplace_get_program,
payouts_list
```

## Tips for AI Agents

1. **Pagination:** `items` array + `has_more` boolean. Use `key` of last item as `--starting-after` cursor.
2. **Timestamps:** Epoch milliseconds. Filter with `--min-created` / `--max-created`.
3. **Resource IDs:** Always `key` string field, never a numeric `id`.
4. **Money amounts:** In cents. `9900` = $99.00 USD.
5. **`--fields`:** Reduces output size significantly for large result sets.
6. **Errors:** Check exit code + stderr JSON `{ "error": "...", "code": "..." }`.
7. **Paginate all:** `has_more: true` means there's another page — fetch it with the cursor.
8. **Discovering groups:** Use `partnerstack groups list` to find group slugs for applications.
9. **Customer attribution:** `partner_key` on customer create != `partnership_key`. Use the partnership's key if applying to a specific partnership.
10. **Webhooks events:** Common events include `partnership.created`, `transaction.created`, `payout.created`, `lead.created`.
11. **Stats export:** Async — triggers email delivery, not immediate response.
12. **Marketplace API:** Uses same API key but represents the partner view of available programs.
13. **`--quiet` flag:** Useful for fire-and-forget operations where you only care about success/failure.
14. **Rate limits:** The client has built-in exponential backoff for 429 responses.
15. **Auth errors:** If you get `AUTH_ERROR`, check that both `PARTNERSTACK_API_KEY` (pk_*) and `PARTNERSTACK_SECRET_KEY` (sk_*) are set. Both are required.
