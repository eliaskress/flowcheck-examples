/**
 * FlowCheck Full Sync
 *
 * Trigger a full sync of all connected integrations (Stripe, Plaid, Shopify)
 * and inspect the results. Useful for on-demand data refresh before generating
 * reports or after connecting a new integration.
 *
 * Rate limit: 1 sync per 5 minutes per tenant.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/full-sync.mjs
 *
 * cURL equivalent:
 *   curl -X POST https://developer.usepopup.com/api/v0/sync \
 *     -H "Authorization: Bearer fc_test_..."
 */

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

console.log("Triggering full sync...");
const res = await fetch(`${BASE}/sync`, { method: "POST", headers });
const json = await res.json();

if (res.status === 429) {
  console.log("Rate limited. Wait 5 minutes between syncs.");
  console.log(json.errors[0].detail);
  process.exit(0);
}

if (!res.ok) {
  console.error(`Sync failed (${res.status}):`);
  console.error(json.errors?.[0]?.detail || JSON.stringify(json));
  process.exit(1);
}

const { data } = json;

console.log();
console.log("=== Sync Results ===");
console.log(`Synced:  ${data.synced.join(", ") || "none"}`);
console.log(`Skipped: ${data.skipped.join(", ") || "none"}`);
console.log();

if (data.synced.includes("stripe") && data.stripe) {
  console.log(`Stripe:  ${data.stripe.payouts_synced} payouts synced`);
}

if (data.synced.includes("shopify") && data.shopify) {
  console.log(`Shopify: ${data.shopify.orders_synced} orders synced, ${data.shopify.refunds_detected} refunds`);
}

if (data.synced.includes("plaid") && data.plaid) {
  console.log(`Plaid:   ${data.plaid.added} added, ${data.plaid.modified} modified, ${data.plaid.removed} removed`);
}

if (data.reconciliation) {
  console.log();
  console.log("=== Reconciliation ===");
  console.log(`Matched: ${data.reconciliation.matched}`);
  console.log(`Issues:  ${data.reconciliation.issues_detected}`);
}
