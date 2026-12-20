import "dotenv/config";
import test from "node:test";
import assert from "node:assert/strict";
test(
  "gateway + Redis session + MongoDB conversation + graph",
  { skip: !process.env.TEST_API },
  async () => {
    let cookie = "";
    const base = "http://127.0.0.1:8000";
    async function call(path, body, status = 200) {
      const response = await fetch(base + path, {
        method: body ? "POST" : "GET",
        headers: { cookie, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (path.startsWith("/auth/") || path === "/agent/chat") {
        assert.ok(Number(response.headers.get("x-ratelimit-limit")) > 0);
        assert.match(response.headers.get("x-ratelimit-remaining"), /^\d+$/);
      }
      const data = await response.text();
      assert.equal(response.status, status, path + " " + data.slice(0, 130));
      if (response.headers.has("set-cookie"))
        cookie = response.headers.get("set-cookie").split(";")[0];
      return JSON.parse(data);
    }
    await call("/auth/me", undefined, 401);
    const user = await call("/auth/login", { demo: true });
    assert.equal((await call("/auth/me"))._id, user._id);
    const plans = await call("/billing/plans");
    assert.equal(plans.pro.credits, 1000);
    await call("/billing/create-order", { plan: "invalid" }, 400);
    await call("/billing/create-order", { plan: "starter" }, 503);
    const chat = await call("/chat/create-conversation", {}, 201);
    const result = await call("/agent/chat", {
      conversationId: chat._id,
      agent: "auto",
      prompt: "hello",
    });
    assert.equal(
      (await call("/auth/me")).credits,
      user.credits - (process.env.OLLAMA_MODEL ? 0 : 1),
    );
    assert.equal(result.message.agent, "chat");
    assert.equal(result.conversation.title, "hello");
    assert.equal((await call("/chat/get-messages/" + chat._id)).length, 2);
    await call("/chat/get-messages/000000000000000000000000", undefined, 404);
    assert.equal(
      (
        await fetch(base + "/chat/delete-conversation/" + chat._id, {
          method: "DELETE",
          headers: { cookie },
        })
      ).status,
      204,
    );
    const session = cookie;
    await call("/auth/logout", {});
    cookie = session;
    await call("/auth/me", undefined, 401);
  },
);
