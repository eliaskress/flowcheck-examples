/**
 * FlowCheck Quick Start
 *
 * Get your Stripe + bank balance and recent payouts in 10 lines.
 * Works with sandbox keys — no Stripe or Plaid connection needed.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/quick-start.mjs
 *
 * cURL equivalent:
 *   curl https://developer.usepopup.com/api/v0/balance \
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

// 1. Get balance
const balanceRes = await fetch(`${BASE}/balance`, { headers });
const { data: balance } = await balanceRes.json();

console.log("=== Balance ===");
console.log(`Stripe available: $${(balance.stripe.available / 100).toFixed(2)}`);
console.log(`Stripe pending:   $${(balance.stripe.pending / 100).toFixed(2)}`);
console.log(`Bank current:     $${(balance.bank.current / 100).toFixed(2)}`);
console.log(`Net position:     $${(balance.net_position / 100).toFixed(2)}`);
console.log();

// 2. Get recent payouts
const payoutsRes = await fetch(`${BASE}/payouts?limit=5`, { headers });
const { data: payouts } = await payoutsRes.json();

console.log("=== Recent Payouts ===");
for (const p of payouts) {
  const amount = `$${(p.amount / 100).toFixed(2)}`.padStart(10);
  const status = p.reconciliation_status.padEnd(10);
  console.log(`${amount}  ${status}  ${p.source}  ${p.arrival_date}`);
}
