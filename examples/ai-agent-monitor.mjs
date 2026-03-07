/**
 * FlowCheck AI Agent Monitor
 *
 * Fetch financial position and alerts in a format designed for AI agents.
 * Use this to feed FlowCheck data into Claude, GPT, or any LLM-based system.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/ai-agent-monitor.mjs
 *
 * cURL equivalents:
 *   curl https://developer.usepopup.com/api/v0/agent/position \
 *     -H "Authorization: Bearer fc_test_..."
 *   curl https://developer.usepopup.com/api/v0/agent/alerts \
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

// 1. Get financial position (optimized for AI consumption)
const posRes = await fetch(`${BASE}/agent/position`, { headers });
const { data: position } = await posRes.json();

console.log("=== Financial Position (Agent Format) ===");
console.log(`Health:    ${position.health_score}/100`);
console.log(`Matched:   ${position.matched_count} payouts`);
console.log(`Unmatched: ${position.unmatched_count} payouts`);
console.log(`Pending:   ${position.pending_count} payouts`);
console.log(`Issues:    ${position.open_issues}`);
console.log();
console.log("Summary for LLM:");
console.log(position.summary);
console.log();

// 2. Get active alerts
const alertsRes = await fetch(`${BASE}/agent/alerts`, { headers });
const { data: alerts } = await alertsRes.json();

console.log(`=== ${alerts.count} Active Alerts ===`);
for (const alert of alerts.alerts) {
  console.log(`  [${alert.severity.toUpperCase()}] ${alert.title}`);
  console.log(`           ${alert.description}`);
  console.log(`           Payout: ${alert.payout_id} | Type: ${alert.type}`);
  console.log();
}

// 3. Example: Build a prompt for an AI agent
console.log("=== Example LLM Prompt ===");
const prompt = `You are a financial monitoring agent. Here is the current status:

Position: ${position.summary}

${alerts.count > 0 ? `Alerts:\n${alerts.alerts.map((a) => `- [${a.severity}] ${a.title}: ${a.description}`).join("\n")}` : "No active alerts."}

Based on this data, what actions should the business owner take?`;

console.log(prompt);
