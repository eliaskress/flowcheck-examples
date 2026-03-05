/**
 * Check Stripe + bank balances in a single call
 *
 * Usage:
 *   FLOWCHECK_API_KEY=fc_test_xxx npx tsx examples/balance.ts
 */
import { FlowCheck } from "@flowcheck/sdk";

const fc = new FlowCheck(process.env.FLOWCHECK_API_KEY!);

const { data } = await fc.balance();

console.log("Stripe");
console.log(`  Available: $${(data.stripe.available / 100).toFixed(2)}`);
console.log(`  Pending:   $${(data.stripe.pending / 100).toFixed(2)}`);

console.log("Bank");
console.log(`  Available: $${(data.bank.available / 100).toFixed(2)}`);
console.log(`  Current:   $${(data.bank.current / 100).toFixed(2)}`);
console.log(`  Institution: ${data.bank.institution}`);
console.log(`  Last synced: ${data.bank.last_updated}`);

const gap = data.stripe.available - data.bank.available;
if (Math.abs(gap) > 100) {
  console.log(
    `\nNote: $${(Math.abs(gap) / 100).toFixed(2)} difference between Stripe and bank`,
  );
}
