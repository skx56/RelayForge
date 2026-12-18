import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
test("per-agent rate limit", { skip: !process.env.TEST_API }, async () => {
  const { redis } = await import("../backend/shared/config/db.js");
  const { checkAgentLimit } =
    await import("../backend/services/agent/config/agentLimit.js");
  const id = randomUUID();
  try {
    for (let n = 0; n < 5; n++) await checkAgentLimit(id, "pdf");
    await assert.rejects(checkAgentLimit(id, "pdf"), { status: 429 });
    await checkAgentLimit(id, "chat");
  } finally {
    redis.disconnect();
  }
});
