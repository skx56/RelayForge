import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import express from "express";
import Redis from "ioredis";
import { installRateLimits } from "../backend/gateway/rateLimit.js";

async function gateway(t, redis, env = {}) {
  const app = express();
  installRateLimits(app, redis, env);
  app.use((req, res) => res.sendStatus(204));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  return (path, headers = {}, method = "POST") =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      method,
      headers,
    });
}

test("gateway ignores untrusted forwarded IPs and fails closed on Redis errors", async (t) => {
  const keys = [];
  const request = await gateway(t, {
    eval: async (script, n, key) => {
      keys.push(key);
      throw new Error("offline");
    },
    get: async () => {
      throw new Error("offline");
    },
  });
  for (const ip of ["192.0.2.1", "192.0.2.2"]) {
    assert.equal(
      (await request("/auth/login", { "x-forwarded-for": ip })).status,
      503,
    );
  }
  assert.deepEqual(keys, Array(2).fill("gateway:rate:auth:127.0.0.1"));
  assert.equal(
    (await request("/agent/chat", { cookie: "session=abc" })).status,
    503,
  );
  assert.equal(
    (await request("/agent/chat", { "x-user-id": "spoofed" })).status,
    401,
  );
  assert.equal((await request("/agent/download/file", {}, "GET")).status, 204);
  assert.equal((await request("/chat/conversations")).status, 204);
});

test(
  "Redis sliding windows are shared across gateway replicas",
  { skip: !process.env.TEST_API },
  async (t) => {
    const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379");
    const other = redis.duplicate();
    t.after(() => {
      redis.disconnect();
      other.disconnect();
    });
    const env = {
      GATEWAY_TRUSTED_PROXIES: "loopback",
      GATEWAY_AUTH_LIMIT: 2,
      GATEWAY_AGENT_LIMIT: 3,
      GATEWAY_WINDOW_SECONDS: 30,
    };
    const a = await gateway(t, redis, env),
      b = await gateway(t, other, env);
    const first = "2001:db8:" + randomUUID().slice(0, 4) + "::1";
    const ip = { "x-forwarded-for": first };
    const login = await a("/auth/login", ip);
    assert.equal(login.status, 204);
    assert.equal(login.headers.get("x-ratelimit-remaining"), "1");
    assert.equal((await b("/auth/me", ip, "GET")).status, 204);
    const denied = await a("/auth/logout", {
      "x-forwarded-for": first.replace("::", ":0:0:0:0:"),
    });
    assert.equal(denied.status, 429);
    assert.ok(Number(denied.headers.get("retry-after")) > 0);
    assert.equal(
      (await a("/auth/login", { "x-forwarded-for": first + "2" })).status,
      204,
    );
    const user = randomUUID();
    async function session(uid) {
      const id = randomUUID();
      await redis.set("session-" + id, uid, "EX", 60);
      return { cookie: "session=" + id };
    }
    const one = await session(user),
      two = await session(user),
      third = await session(randomUUID());
    const responses = await Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        (i % 2 ? a : b)("/agent/chat", {
          ...(i % 2 ? one : two),
          "x-user-id": randomUUID(),
          "x-forwarded-for": "192.0.2." + i,
        }),
      ),
    );
    assert.equal(responses.filter((r) => r.status === 204).length, 3);
    assert.equal(responses.filter((r) => r.status === 429).length, 9);
    assert.equal((await a("/agent/chat", third)).status, 204);
    assert.equal(
      (await a("/agent/chat", { cookie: "session=" + randomUUID() })).status,
      401,
    );
    const key = "gateway:rate:agent:" + user;
    assert.equal(await redis.zcard(key), 3);
    assert.ok((await redis.pttl(key)) > 0);
    // Age just the oldest hit. Exactly one slot should reopen.
    const [oldest] = await redis.zrange(key, 0, 0);
    await redis.zadd(key, 0, oldest);
    assert.equal((await b("/agent/chat", two)).status, 204);
    assert.equal((await a("/agent/chat", one)).status, 429);
  },
);
