/**
 * FlowCheck Daily Cash Flow Report
 *
 * Generate a formatted cash flow summary for the last 7 or 30 days.
 * Shows daily inflows, outflows, and net — useful for Slack bots or email reports.
 *
 * Usage:
 *   export FLOWCHECK_API_KEY="fc_test_..."
 *   node examples/daily-cashflow-report.mjs         # 30-day window
 *   node examples/daily-cashflow-report.mjs 7d      # 7-day window
 *
 * cURL equivalent:
 *   curl "https://developer.usepopup.com/api/v0/cashflow?window=30d" \
 *     -H "Authorization: Bearer fc_test_..."
 */

const API_KEY = process.env.FLOWCHECK_API_KEY;
if (!API_KEY) {
  console.error("Set FLOWCHECK_API_KEY environment variable first.");
  process.exit(1);
}

const window = process.argv[2] || "30d";
if (!["7d", "30d", "90d"].includes(window)) {
  console.error('Window must be "7d", "30d", or "90d".');
  process.exit(1);
}

const BASE = "https://developer.usepopup.com/api/v0";
const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

const res = await fetch(`${BASE}/cashflow?window=${window}`, { headers });
const { data } = await res.json();

const fmt = (n) => `$${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

console.log(`=== Cash Flow Report (${data.window}) ===`);
console.log(`Trend:    ${data.trend}`);
console.log(`Inflows:  ${fmt(data.total_inflows)}`);
console.log(`Outflows: ${fmt(data.total_outflows)}`);
console.log(`Net:      ${fmt(data.net)}`);
console.log();

// Daily breakdown
console.log("Date          Inflows      Outflows     Net");
console.log("─".repeat(55));

for (const day of data.daily) {
  const inflow = fmt(day.inflows).padStart(12);
  const outflow = fmt(day.outflows).padStart(12);
  const net = fmt(day.net).padStart(12);
  console.log(`${day.date}  ${inflow}  ${outflow}  ${net}`);
}
