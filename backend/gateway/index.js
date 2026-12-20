import "dotenv/config";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import Redis from "ioredis";
import { installRateLimits } from "./rateLimit.js";
const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  enableOfflineQueue: false,
  commandTimeout: 2000,
  maxRetriesPerRequest: 1,
});
redis.on("error", (error) =>
  console.error("Gateway Redis connection failed", error.code),
);
const app = express();
const upstreams = [];
app.use((req, res, next) => {
  if (
    req.method !== "GET" &&
    req.headers.origin &&
    req.headers.origin !== (process.env.CLIENT_URL || "http://localhost:5173")
  )
    return res.sendStatus(403);
  next();
});
installRateLimits(app, redis);
app.use("/chat", (req, res, next) => {
  if (
    !/^\/(create-conversation|get-conversations|get-messages\/[a-f0-9]{24}|delete-conversation\/[a-f0-9]{24})$/.test(
      req.path,
    )
  )
    return res.sendStatus(404);
  next();
});
for (const [name, port] of Object.entries({
  auth: 8001,
  chat: 8002,
  agent: 8003,
  billing: 8004,
})) {
  const target =
    process.env[name.toUpperCase() + "_URL"] || "http://127.0.0.1:" + port;
  upstreams.push(target);
  app.use("/" + name, createProxyMiddleware({ target, changeOrigin: true }));
}
app.get("/healthz", async (req, res) => {
  const results = await Promise.all(
    upstreams.map((url) =>
      fetch(url + "/healthz", { signal: AbortSignal.timeout(2000) })
        .then((r) => r.ok)
        .catch(() => false),
    ),
  );
  const ok =
    results.every(Boolean) &&
    (await redis.ping().then(
      () => true,
      () => false,
    ));
  res.status(ok ? 200 : 503).json({ ok });
});
app.use(express.static("frontend/dist"));
app.listen(8000, process.env.BIND_HOST || "127.0.0.1");
