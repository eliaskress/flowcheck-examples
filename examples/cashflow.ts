/**
 * Daily cash flow breakdown
 *
 * Usage:
 *   FLOWCHECK_API_KEY=fc_test_xxx npx tsx examples/cashflow.ts
 */
import { FlowCheck } from "@flowcheck/sdk";

const fc = new FlowCheck(process.env.FLOWCHECK_API_KEY!);

const { data } = await fc.cashflow("30d");

console.log(`Cash Flow — ${data.window} window`);
console.log(`  Total inflow:  $${(data.total_inflow / 100).toFixed(2)}`);
console.log(`  Total outflow: $${(data.total_outflow / 100).toFixed(2)}`);
console.log(`  Net:           $${(data.net / 100).toFixed(2)}`);

console.log("\nDaily breakdown (last 7 days):");
const recent = data.daily.slice(-7);
for (const day of recent) {
  const bar = "=".repeat(Math.round(day.inflow / 5000));
  console.log(
    `  ${day.date}  +$${(day.inflow / 100).toFixed(2).padStart(10)}  ` +
      `-$${(day.outflow / 100).toFixed(2).padStart(10)}  ${bar}`,
  );
}
