import { redis } from "../../../shared/config/db.js";
import { fail } from "../../../shared/server.js";
export async function checkAgentLimit(userId, agent) {
  const group = { imageAnalyzer: "image", pdfRag: "pdf" }[agent] || agent;
  const limit = ["chat", "chatRouter"].includes(group) ? 20 : 5;
  const [count, ttl] = await redis.eval(
    "local n=redis.call('incr',KEYS[1]); if n==1 then redis.call('expire',KEYS[1],60) end; return {n,redis.call('ttl',KEYS[1])}",
    1,
    "rate:" + userId + ":" + group,
  );
  if (count > limit)
    fail(429, "Rate limit reached. Try again in " + ttl + " seconds.");
}
