/**
 * Register a webhook endpoint and verify incoming signatures
 *
 * Usage:
 *   FLOWCHECK_API_KEY=fc_test_xxx npx tsx examples/webhooks.ts
 */
import { createHmac, timingSafeEqual } from "crypto";
import { FlowCheck } from "@flowcheck/sdk";

const fc = new FlowCheck(process.env.FLOWCHECK_API_KEY!);

// 1. Register a webhook
const { data: webhook } = await fc.createWebhook(
  "https://example.com/webhooks/flowcheck",
  ["payout.matched", "discrepancy.created"],
);

console.log(`Webhook registered: ${webhook.id}`);
console.log(`URL: ${webhook.url}`);
console.log(`Events: ${webhook.events.join(", ")}`);
console.log(`Signing secret: ${webhook.signing_secret}`);
console.log("Save this secret — it won't be shown again.\n");

// 2. List all webhooks
const { data: all } = await fc.webhooks();
console.log(`Total webhooks: ${all.length}`);
for (const wh of all) {
  console.log(`  ${wh.id}: ${wh.url} (${wh.active ? "active" : "disabled"})`);
}

// 3. How to verify a webhook signature
//    (Example function — use this in your webhook handler)
function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string,
): boolean {
  // Header format: t=1709640000,v1=abc123...
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((p) => {
      const [k, v] = p.split("=");
      return [k, v];
    }),
  );

  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;

  // Reject if older than 5 minutes
  const age = Date.now() / 1000 - Number(timestamp);
  if (age > 300) return false;

  // Compute expected signature
  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");

  // Constant-time comparison
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

console.log("\nSignature verification function ready.");
console.log("Use verifyWebhookSignature(body, header, secret) in your handler.");
