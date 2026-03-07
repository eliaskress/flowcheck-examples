/**
 * FlowCheck Reconciliation Check
 *
 * Check your 30-day reconciliation health score, find unmatched payouts,
 * and list any open discrepancies.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/reconciliation-check.mjs
 *
 * cURL equivalents:
 *   curl https://developer.usepopup.com/api/v0/reconcile/summary \
 *     -H "Authorization: Bearer fc_test_..."
 *   curl https://developer.usepopup.com/api/v0/discrepancies \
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

// 1. Reconciliation summary
const summaryRes = await fetch(`${BASE}/reconcile/summary`, { headers });
const { data: summary } = await summaryRes.json();

console.log("=== Reconciliation Health ===");
console.log(`Score:     ${summary.health_score}/100`);
console.log(`Period:    ${summary.period_days} days`);
console.log(`Matched:   ${summary.by_status.matched.count} payouts ($${(summary.by_status.matched.total_amount / 100).toFixed(2)})`);
console.log(`Pending:   ${summary.by_status.pending.count} payouts ($${(summary.by_status.pending.total_amount / 100).toFixed(2)})`);
console.log(`Unmatched: ${summary.by_status.unmatched.count} payouts ($${(summary.by_status.unmatched.total_amount / 100).toFixed(2)})`);
console.log();

// 2. Open discrepancies
const discRes = await fetch(`${BASE}/discrepancies?status=open`, { headers });
const { data: discrepancies } = await discRes.json();

if (discrepancies.length === 0) {
  console.log("=== No open discrepancies ===");
} else {
  console.log(`=== ${discrepancies.length} Open Discrepancies ===`);
  for (const d of discrepancies) {
    const delta = d.delta ? ` ($${(d.delta / 100).toFixed(2)} difference)` : "";
    console.log(`  [${d.severity.toUpperCase()}] ${d.title}${delta}`);
    console.log(`           ${d.description}`);
    console.log();
  }
}

// 3. If there are unmatched payouts, show them
if (summary.by_status.unmatched.count > 0) {
  const payoutsRes = await fetch(`${BASE}/payouts?limit=10`, { headers });
  const { data: payouts } = await payoutsRes.json();

  const unmatched = payouts.filter((p) => p.reconciliation_status === "unmatched");
  if (unmatched.length > 0) {
    console.log("=== Unmatched Payouts ===");
    for (const p of unmatched) {
      console.log(`  ${p.source} $${(p.amount / 100).toFixed(2)} on ${p.arrival_date} (${p.status})`);
    }
  }
}
