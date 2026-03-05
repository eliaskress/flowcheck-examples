/**
 * AI agent financial summary — designed for automated monitoring
 *
 * Usage:
 *   FLOWCHECK_API_KEY=fc_test_xxx npx tsx examples/agent.ts
 */
import { FlowCheck } from "@flowcheck/sdk";

const fc = new FlowCheck(process.env.FLOWCHECK_API_KEY!);

// Get position summary (single call, everything an agent needs)
const { data: position } = await fc.agentPosition();

console.log(`Financial Position (as of ${position.as_of})`);
console.log(`  Health score: ${position.health_score}/100`);
console.log(`  Stripe available: $${(position.balances.stripe_available / 100).toFixed(2)}`);
console.log(`  Bank available:   $${(position.balances.bank_available / 100).toFixed(2)}`);
console.log(`  Last 7 days: ${position.last_7_days.payouts_count} payouts, ` +
  `${position.last_7_days.matched} matched, ${position.last_7_days.unmatched} unmatched`);

// Get active alerts
const { data: alerts } = await fc.agentAlerts();

if (alerts.total === 0) {
  console.log("\nNo active alerts.");
} else {
  console.log(`\nActive alerts: ${alerts.total} (${alerts.high} high, ${alerts.medium} medium, ${alerts.low} low)`);
  for (const alert of alerts.alerts) {
    const icon = alert.severity === "high" ? "[!]" : alert.severity === "medium" ? "[~]" : "[ ]";
    console.log(`  ${icon} ${alert.summary}`);
  }
}
