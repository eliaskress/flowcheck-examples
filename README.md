# FlowCheck Examples

Practical examples for the [FlowCheck API](https://flowcheck.dev) — unified Stripe + bank reconciliation for developers.

Every example works with **sandbox mode** (`fc_test_*` keys). No Stripe or Plaid connection needed to try them.

## Quick Start

```bash
# 1. Get a sandbox API key
curl -X POST https://developer.usepopup.com/api/v0/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "you@example.com"}'

# 2. Set your key
export FLOWCHECK_API_KEY="fc_test_..."

# 3. Run any example
node examples/quick-start.mjs
```

## Examples

| File | Description |
|------|-------------|
| [`examples/quick-start.mjs`](examples/quick-start.mjs) | Get your balance and payouts in 10 lines |
| [`examples/reconciliation-check.mjs`](examples/reconciliation-check.mjs) | Check reconciliation health and flag issues |
| [`examples/daily-cashflow-report.mjs`](examples/daily-cashflow-report.mjs) | Generate a daily cash flow summary |
| [`examples/webhook-setup.mjs`](examples/webhook-setup.mjs) | Register a webhook and verify signatures |
| [`examples/ai-agent-monitor.mjs`](examples/ai-agent-monitor.mjs) | Feed financial data to an AI agent |
| [`examples/full-sync.mjs`](examples/full-sync.mjs) | Trigger a full sync and inspect results |

## Using the SDK

```bash
npm install flowcheck-sdk
```

```javascript
import { FlowCheck } from "flowcheck-sdk";

const fc = new FlowCheck({ apiKey: process.env.FLOWCHECK_API_KEY });
const balance = await fc.balance();
console.log(`Stripe: $${(balance.stripe.available / 100).toFixed(2)}`);
console.log(`Bank:   $${(balance.bank.current / 100).toFixed(2)}`);
```

## Using cURL

Every example includes the equivalent cURL command in comments. You can also browse the [full API docs](https://flowcheck.dev/docs).

## Environment

Set `FLOWCHECK_API_KEY` in your environment or create a `.env` file:

```
FLOWCHECK_API_KEY=fc_test_your_key_here
```

## Links

- [API Docs](https://flowcheck.dev/docs)
- [SDK on npm](https://www.npmjs.com/package/flowcheck-sdk)
- [OpenAPI Spec](https://developer.usepopup.com/api/.well-known/openapi.json)
- [LLM Integration](https://developer.usepopup.com/api/llms.txt)
