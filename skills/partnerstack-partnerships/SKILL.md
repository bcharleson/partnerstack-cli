# partnerstack-partnerships — Full PartnerStack Partner Program Management

Manage every aspect of a PartnerStack partner program: partnerships, customers, leads, deals, transactions, actions, rewards, webhooks, marketplace, and payouts. All 44 commands available as CLI and MCP tools.

## install

```bash
npm install -g partnerstack-cli

# Authenticate (store key in ~/.partnerstack-cli/config.json)
partnerstack login --api-key <key>

# Or set env var (preferred for agents)
export PARTNERSTACK_API_KEY="your_api_key_here"

# Verify
partnerstack status --pretty
```

Get your API key: Partner Dashboard → Settings → API → Reveal

---

## response shape

All list commands return:
```json
{ "items": [...], "has_more": false, "total": 100 }
```

All single-item commands return the object directly:
```json
{ "key": "par_abc123", "created_at": 1700000000000, ... }
```

**Timestamps are epoch milliseconds.** Resource IDs are `key` strings, never numeric.
**Money amounts are in cents.** `9900` = $99.00.

Pipe with `jq` for extraction:
```bash
partnerstack partnerships list | jq '.items[] | {key: .key, name: .name}'
partnerstack transactions list | jq '.items[] | {key, amount_cents: .amount, currency}'
```

---

## pagination

```bash
# Page 1
partnerstack customers list --limit 50

# Page 2: use the `key` of the last item as the cursor
partnerstack customers list --limit 50 --starting-after <last-item-key>

# Keep paginating until has_more is false
```

Loop until done:
```bash
CURSOR=""
while true; do
  RESULT=$(partnerstack customers list --limit 100 ${CURSOR:+--starting-after "$CURSOR"})
  echo "$RESULT" | jq '.items[]'
  HAS_MORE=$(echo "$RESULT" | jq -r '.has_more')
  [ "$HAS_MORE" = "false" ] && break
  CURSOR=$(echo "$RESULT" | jq -r '.items[-1].key')
done
```

---

## partnerships

```bash
# List all partnerships
partnerstack partnerships list --pretty
partnerstack partnerships list --limit 100 --fields "key,name,status"

# Filter by date range
partnerstack partnerships list --min-created 1700000000000 --max-created 1720000000000

# Get a specific partnership
partnerstack partnerships get <key> --pretty

# Update status or group
partnerstack partnerships update <key> --status active
partnerstack partnerships update <key> --group-key <group-key>

# Invite a team member to a partnership
partnerstack partnerships add-member <key> --email "partner@example.com" --name "Jane Doe" --role "admin"

# Tag a partnership (replaces all tags)
partnerstack partnerships tag <key> --tags "vip,enterprise,tier-1"

# Archive a partnership
partnerstack partnerships delete <key>
```

Common patterns:
```bash
# Find all active partnerships and their keys
partnerstack partnerships list --limit 250 | jq '.items[] | select(.status == "active") | {key, name}'

# Tag all partnerships with a specific group as VIP
for KEY in $(partnerstack partnerships list --limit 250 | jq -r '.items[] | select(.group_key == "par_grp_abc") | .key'); do
  partnerstack partnerships tag "$KEY" --tags "vip"
done

# Find recently added partnerships (last 30 days)
THIRTY_DAYS_AGO=$(node -e "console.log(Date.now() - 30*24*60*60*1000)")
partnerstack partnerships list --min-created "$THIRTY_DAYS_AGO" | jq '.items[] | {key, name, created_at}'
```

---

## customers

```bash
# List all customers
partnerstack customers list --pretty
partnerstack customers list --limit 100 --order-by -created_at --fields "key,email,partnership_key"

# Get a specific customer
partnerstack customers get <key> --pretty

# Create a customer (attribute to a partner)
partnerstack customers create \
  --customer-key "usr_12345" \
  --partner-key <partnership-key> \
  --email "user@example.com" \
  --name "Jane Smith" \
  --provider-key "cus_stripe_abc123"

# Update customer details
partnerstack customers update <key> --email "newemail@example.com" --provider-key "cus_stripe_xyz"

# Archive a customer
partnerstack customers delete <key>
```

Common patterns:
```bash
# Check if a customer exists by email
partnerstack customers list | jq '.items[] | select(.email == "user@example.com")'

# Create customer and capture their PartnerStack key
PS_CUSTOMER_KEY=$(partnerstack customers create \
  --customer-key "my-user-id" \
  --partner-key <partnership-key> \
  --email "user@example.com" | jq -r '.key')
echo "PartnerStack customer key: $PS_CUSTOMER_KEY"

# List customers for a specific partnership
partnerstack customers list | jq '.items[] | select(.partnership_key == "<partnership-key>")'
```

---

## leads

```bash
# List leads
partnerstack leads list --pretty
partnerstack leads list --limit 100 --partnership-key <key>
partnerstack leads list --partner-key <key> --order-by -created_at

# Get a specific lead
partnerstack leads get <key> --pretty

# Create a lead (attributed to a partner)
partnerstack leads create \
  --partnership-key <key> \
  --email "prospect@company.com" \
  --name "John Prospect" \
  --phone "+1-555-000-0001" \
  --company "Acme Corp"

# Update lead details
partnerstack leads update <key> --status "qualified" --company "Acme Corp"

# Convert lead to customer (when they sign up)
partnerstack leads convert <key>
partnerstack leads convert <key> --customer-key "my-user-id-123"
partnerstack leads convert <key> --customer-key "my-user-id-123" --email "confirmed@example.com"

# Archive a lead
partnerstack leads delete <key>
```

Common patterns:
```bash
# Full lead-to-customer pipeline
# 1. Create lead when partner refers someone
LEAD=$(partnerstack leads create \
  --partnership-key <partnership-key> \
  --email "newlead@example.com" \
  --name "New Lead" | jq -r '.key')

# 2. Convert when they sign up in your product
CUSTOMER=$(partnerstack leads convert "$LEAD" \
  --customer-key "your-internal-user-id" | jq -r '.key')

# 3. Record their first transaction for commission
partnerstack transactions create \
  --customer-key "$CUSTOMER" \
  --amount 9900 \
  --currency USD

# List all unconverted leads for a partner
partnerstack leads list --partnership-key <key> | \
  jq '.items[] | select(.converted == false) | {key, email, name, created_at}'
```

---

## deals

```bash
# List deals
partnerstack deals list --pretty
partnerstack deals list --partnership-key <key> --order-by -created_at

# Get a deal
partnerstack deals get <key> --pretty

# Create a deal
partnerstack deals create \
  --partnership-key <key> \
  --name "Enterprise Deal — Acme Corp" \
  --value 500000 \
  --currency USD \
  --stage "discovery" \
  --close-date 1735689600000

# Update deal stage/value
partnerstack deals update <key> --stage "closed_won" --value 750000
partnerstack deals update <key> --close-date 1736000000000

# Convert deal to customer/transaction
partnerstack deals convert <key>
partnerstack deals convert <key> --customer-key "acme-org-id"

# Archive a deal
partnerstack deals delete <key>
```

Common patterns:
```bash
# Close a deal and create the transaction
DEAL_KEY="<deal-key>"
partnerstack deals update "$DEAL_KEY" --stage "closed_won"

CUSTOMER=$(partnerstack deals convert "$DEAL_KEY" --customer-key "acme-001" | jq -r '.key')

partnerstack transactions create \
  --customer-key "$CUSTOMER" \
  --amount 750000 \
  --currency USD

# Pipeline summary — deals by stage
partnerstack deals list --limit 250 | \
  jq 'group_by(.stage) | map({stage: .[0].stage, count: length, total_value: map(.value) | add})'
```

---

## transactions

Amounts are always in **cents**. `9900` = $99.00.

```bash
# List transactions
partnerstack transactions list --pretty
partnerstack transactions list --limit 100 --order-by -created_at
partnerstack transactions list --min-created 1700000000000 --max-created 1720000000000

# Record a transaction (triggers commission calculation)
# By PartnerStack customer key
partnerstack transactions create --customer-key <ps-key> --amount 9900 --currency USD

# By your external customer key
partnerstack transactions create --customer-external-key "your-user-id" --amount 9900

# By customer email
partnerstack transactions create --customer-email "user@example.com" --amount 4900 --currency USD

# With product/category
partnerstack transactions create \
  --customer-email "user@example.com" \
  --amount 9900 \
  --product-key "pro-plan" \
  --category-key "saas"

# Delete/reverse a transaction
partnerstack transactions delete <key>
```

Common patterns:
```bash
# Record monthly recurring revenue for all active subscriptions
# (call this on each billing cycle)
partnerstack transactions create \
  --customer-external-key "$USER_ID" \
  --amount "$AMOUNT_CENTS" \
  --currency USD \
  --product-key "$PLAN_KEY"

# Calculate total commissionable revenue this month
START=$(node -e "const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); console.log(d.getTime())")
partnerstack transactions list --min-created "$START" --limit 250 | \
  jq '[.items[].amount] | add'

# Reverse a bad transaction
partnerstack transactions list | jq '.items[] | select(.customer_email == "user@example.com") | .key'
partnerstack transactions delete <key>
```

---

## actions

Record custom partner actions to trigger action-based rewards.

```bash
# List actions
partnerstack actions list --pretty
partnerstack actions list --limit 100

# Record an action (triggers action reward if configured)
partnerstack actions create --partnership-key <key> --action-type "demo_booked"
partnerstack actions create --partnership-key <key> --action-type "webinar_attended"
partnerstack actions create --partnership-key <key> --action-type "referral_submitted" \
  --meta '{"lead_email": "prospect@example.com", "lead_company": "Acme"}'

# Archive an action
partnerstack actions delete <key>
```

---

## rewards

```bash
# List all rewards
partnerstack rewards list --pretty
partnerstack rewards list --limit 100

# Create a manual reward for a partner
partnerstack rewards create \
  --partnership-key <key> \
  --amount 5000 \
  --currency USD \
  --description "Q4 performance bonus"

partnerstack rewards create \
  --partnership-key <key> \
  --amount 25000 \
  --description "Enterprise deal bonus — Acme Corp"
```

---

## groups

```bash
# List all partner groups (use slugs for applications)
partnerstack groups list --pretty
partnerstack groups list | jq '.items[] | {key, name, slug}'
```

---

## links

```bash
# List referral links for a partnership
partnerstack links list <partnership-identifier> --pretty
partnerstack links list <partnership-identifier> | jq '.items[] | {key, url, label}'
```

---

## applications

Submit a partner application programmatically.

```bash
# Get available groups/slugs first
partnerstack groups list | jq '.items[] | {slug, name}'

# Submit an application
partnerstack applications create \
  --group-slug "technology-partners" \
  --first-name "Jane" \
  --last-name "Doe" \
  --email "jane@example.com" \
  --business-name "Example Agency"
```

---

## webhooks

```bash
# List all webhooks
partnerstack webhooks list --pretty

# Get a specific webhook
partnerstack webhooks get <key> --pretty

# Create a webhook
partnerstack webhooks create \
  --url "https://yourapp.com/webhooks/partnerstack" \
  --event "partnership.created" \
  --secret "your-hmac-signing-secret"

# Common events to subscribe to:
# partnership.created, partnership.approved, partnership.archived
# customer.created
# transaction.created
# payout.created, payout.sent
# lead.created, lead.converted
# deal.created, deal.updated, deal.converted

# Update a webhook
partnerstack webhooks update <key> --url "https://newapp.com/webhooks/partnerstack"
partnerstack webhooks update <key> --secret "new-signing-secret"

# Delete a webhook
partnerstack webhooks delete <key>
```

Common patterns:
```bash
# Set up full event coverage with one webhook
partnerstack webhooks create \
  --url "https://yourapp.com/webhooks/partnerstack" \
  --event "transaction.created" \
  --secret "$(openssl rand -hex 32)"

# Rotate signing secret on all webhooks
for KEY in $(partnerstack webhooks list | jq -r '.items[].key'); do
  NEW_SECRET=$(openssl rand -hex 32)
  partnerstack webhooks update "$KEY" --secret "$NEW_SECRET"
  echo "Rotated secret for webhook $KEY: $NEW_SECRET"
done
```

---

## stats export

Trigger an async vendor report export (delivered by email, up to 30 min).

```bash
# Get report config key from PartnerStack dashboard first
partnerstack stats export --report-key <vendor_report_configuration_key>
```

---

## marketplace (Partner API)

Browse programs available to join as a partner.

```bash
# Browse all programs
partnerstack marketplace list-programs --pretty
partnerstack marketplace list-programs --limit 50 --category "saas"
partnerstack marketplace list-programs | jq '.items[] | {key, name, category}'

# Get details on a specific program
partnerstack marketplace get-program <key> --pretty
partnerstack marketplace get-program <key> | jq '{name, description, offers: .offers}'
```

---

## payouts (Partner API)

```bash
# List your payouts as a partner
partnerstack payouts list --pretty
partnerstack payouts list --limit 100 --order-by -created_at

# Check pending payouts
partnerstack payouts list | jq '.items[] | select(.status == "pending") | {key, amount, currency, status}'

# Payout summary by status
partnerstack payouts list --limit 250 | \
  jq 'group_by(.status) | map({status: .[0].status, count: length, total_cents: map(.amount) | add})'
```

Payout statuses: `new`, `pending`, `successful`, `failed`

---

## common multi-step workflows

### Onboard a new partner and attribute their first customer

```bash
# 1. Find the partnership
PARTNERSHIP=$(partnerstack partnerships list --fields "key,name" | \
  jq -r '.items[] | select(.name | test("Acme"; "i")) | .key' | head -1)

# 2. Check their referral links
partnerstack links list "$PARTNERSHIP" | jq '.items[] | {url}'

# 3. When their referral signs up — create the customer
CUSTOMER=$(partnerstack customers create \
  --customer-key "new-user-id-789" \
  --partner-key "$PARTNERSHIP" \
  --email "newuser@startup.com" \
  --name "New User" \
  --provider-key "cus_stripe_xyz" | jq -r '.key')

# 4. Record their first transaction (triggers commission)
partnerstack transactions create \
  --customer-key "$CUSTOMER" \
  --amount 9900 \
  --currency USD
```

### Full lead tracking pipeline

```bash
# Partner sends a prospect — create a lead
LEAD=$(partnerstack leads create \
  --partnership-key <partnership-key> \
  --email "prospect@bigcorp.com" \
  --name "Big Corp Decision Maker" \
  --company "Big Corp" | jq -r '.key')

# Create a deal in parallel
DEAL=$(partnerstack deals create \
  --partnership-key <partnership-key> \
  --name "Big Corp — Enterprise" \
  --value 1200000 \
  --stage "discovery" | jq -r '.key')

# They sign up — convert the lead
CUSTOMER=$(partnerstack leads convert "$LEAD" --customer-key "bigcorp-001" | jq -r '.key')

# Close the deal
partnerstack deals update "$DEAL" --stage "closed_won" --value 1500000
partnerstack deals convert "$DEAL" --customer-key "bigcorp-001"

# Record annual transaction
partnerstack transactions create \
  --customer-key "$CUSTOMER" \
  --amount 1500000 \
  --currency USD

# Reward the partner for the deal
partnerstack rewards create \
  --partnership-key <partnership-key> \
  --amount 150000 \
  --description "Closed — Big Corp Enterprise deal"
```

### Month-end commission run

```bash
START=$(node -e "const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); console.log(d.getTime())")
END=$(node -e "console.log(Date.now())")

# All transactions this month
partnerstack transactions list \
  --min-created "$START" \
  --max-created "$END" \
  --limit 250 | \
  jq '{
    total_transactions: .items | length,
    total_revenue_cents: [.items[].amount] | add,
    by_currency: (.items | group_by(.currency) | map({currency: .[0].currency, total: map(.amount) | add}))
  }'

# Check pending payouts
partnerstack payouts list | jq '.items[] | select(.status == "pending")'
```

### Webhook health audit

```bash
# List all webhooks with their endpoints
partnerstack webhooks list | jq '.items[] | {key, url, event}'

# Find webhooks missing a signing secret (security risk)
partnerstack webhooks list | jq '.items[] | select(.secret == null or .secret == "") | {key, url}'
```

---

## output flags

```bash
--pretty              # Human-readable JSON
--fields "a,b,c"      # Return only these top-level fields
--fields "a,b.nested" # Supports dot notation for nested fields
--quiet               # Suppress output, exit code only
--limit N             # Items per page (1-250)
--starting-after <key> # Cursor for next page (key of last item)
--ending-before <key>  # Cursor for previous page
```

---

## mcp config

```json
{
  "mcpServers": {
    "partnerstack": {
      "command": "npx",
      "args": ["-y", "partnerstack-cli", "mcp"],
      "env": {
        "PARTNERSTACK_API_KEY": "your_key_here"
      }
    }
  }
}
```

MCP tool names follow `group_subcommand` convention:
`partnerships_list`, `customers_create`, `leads_convert`, `transactions_create`, `webhooks_create`, etc.

---

## agent tips

1. **Always check `has_more`** — paginate until `false` for complete data sets
2. **Cursor = last item's `key`** — pass it to `--starting-after` for the next page
3. **Timestamps are ms** — `Date.now()` gives you the right format. Divide by 1000 for Unix seconds
4. **Cents, not dollars** — multiply dollar amounts by 100 before passing `--amount`
5. **`customer_key` vs `partner_key`** — `customer_key` is your external ID, `partner_key` is the PartnerStack partnership identifier
6. **Transaction attribution** — use `customer_email` when you don't have the PartnerStack customer key yet
7. **`--quiet` flag** — use for fire-and-forget write operations when you only care about success/failure
8. **Auth errors** — `PARTNERSTACK_API_KEY` env var takes priority over config file
9. **Rate limits** — client has built-in exponential backoff; no need to sleep between calls manually
10. **`--fields`** — always use for large paginations to reduce token consumption
