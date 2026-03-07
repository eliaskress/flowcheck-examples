/**
 * FlowCheck Webhook Setup
 *
 * Register a webhook endpoint and verify the signing secret.
 * Shows how to create, list, and validate webhook signatures.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/webhook-setup.mjs
 *
 * cURL equivalents:
 *   # Create webhook
 *   curl -X POST https://developer.usepopup.com/api/v0/webhooks \
 *     -H "Authorization: Bearer fc_test_..." \
 *     -H "Content-Type: application/json" \
 *     -d '{"url": "https://example.com/webhooks", "events": ["payout.matched"]}'
 *
 *   # List webhooks
 *   curl https://developer.usepopup.com/api/v0/webhooks \
 *     -H "Authorization: Bearer fc_test_..."
 */

import { createHmac } from "node:crypto";

const API_KEY = process.env.FLOWCHECK_API_KEY;
if (!API_KEY) {
  console.error("Set FLOWCHECK_API_KEY environment variable first.");
  process.exit(1);
}

const BASE = "https://developer.usepopup.com/api/v0";
const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

// 1. Create a webhook
console.log("=== Creating Webhook ===");
const createRes = await fetch(`${BASE}/webhooks`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    url: "https://example.com/webhooks/flowcheck",
    events: ["payout.matched", "payout.discrepancy", "balance.threshold"],
  }),
});

const { data: webhook } = await createRes.json();
console.log(`ID:     ${webhook.id}`);
console.log(`URL:    ${webhook.url}`);
console.log(`Events: ${webhook.events.join(", ")}`);
console.log(`Secret: ${webhook.secret}`);
console.log();

// 2. List all webhooks
console.log("=== All Webhooks ===");
const listRes = await fetch(`${BASE}/webhooks`, { headers });
const { data: webhooks } = await listRes.json();

for (const wh of webhooks) {
  const status = wh.active ? "active" : "inactive";
  console.log(`  ${wh.id}  ${status}  ${wh.url}  [${wh.events.join(", ")}]`);
}
console.log();

// 3. Demonstrate signature verification
console.log("=== Signature Verification Example ===");
const secret = webhook.secret;
const timestamp = Math.floor(Date.now() / 1000).toString();
const payload = JSON.stringify({
  event: "payout.matched",
  data: { payout_id: "po_123", amount: 84750 },
});

// FlowCheck signs: HMAC-SHA256(secret, "timestamp.payload")
const signature = createHmac("sha256", secret)
  .update(`${timestamp}.${payload}`)
  .digest("hex");

const header = `t=${timestamp},v1=${signature}`;
console.log(`FlowCheck-Signature: ${header}`);
console.log();

// To verify incoming webhooks in your server:
console.log("// Verification in your webhook handler:");
console.log("// 1. Parse t= and v1= from FlowCheck-Signature header");
console.log("// 2. Compute HMAC-SHA256(secret, `${t}.${rawBody}`)");
console.log("// 3. Compare to v1 value (timing-safe comparison)");
console.log("// 4. Check timestamp is within 5 minutes to prevent replay");
