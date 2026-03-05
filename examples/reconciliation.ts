/**
 * Monitor reconciliation health and investigate unmatched payouts
 *
 * Usage:
 *   FLOWCHECK_API_KEY=fc_test_xxx npx tsx examples/reconciliation.ts
 */
import { FlowCheck } from "@flowcheck/sdk";

const fc = new FlowCheck(process.env.FLOWCHECK_API_KEY!);

// 1. Check overall health
const { data: summary } = await fc.reconciliationSummary();
console.log(`Reconciliation Health: ${summary.health_score}/100`);
console.log(
  `Matched: ${summary.matched}/${summary.total_payouts} payouts ` +
    `($${(summary.matched_amount / 100).toFixed(2)} of $${(summary.total_payout_amount / 100).toFixed(2)})`,
);

if (summary.unmatched > 0) {
  console.log(`\nUnmatched payouts: ${summary.unmatched}`);
}

if (summary.open_discrepancies > 0) {
  console.log(`Open discrepancies: ${summary.open_discrepancies}`);
}

// 2. List open discrepancies
const { data: discrepancies } = await fc.discrepancies({ status: "open" });
if (discrepancies.length > 0) {
  console.log("\nOpen issues:");
  for (const d of discrepancies) {
    console.log(`  [${d.type}] ${d.description}`);
  }
}

// 3. Check a specific payout's reconciliation detail
const { data: payouts } = await fc.payouts({ limit: 1 });
if (payouts.length > 0) {
  const { data: detail } = await fc.reconciliation(payouts[0].id);
  console.log(`\nReconciliation for ${detail.payout_id}:`);
  console.log(`  Status: ${detail.status} (confidence: ${detail.confidence})`);
  console.log(`  Score breakdown:`);
  console.log(`    Amount:      ${detail.match_details.amount_score}/40`);
  console.log(`    Date:        ${detail.match_details.date_score}/30`);
  console.log(`    Description: ${detail.match_details.description_score}/20`);
  console.log(`    Bank ID:     ${detail.match_details.bank_id_score}/10`);
}
