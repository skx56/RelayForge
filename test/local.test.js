import test from "node:test";
import assert from "node:assert/strict";
import { generatePdf } from "../backend/services/agent/utils/generatePdf.js";
test(
  "local generation, downloads, code and PDF retrieval",
  { skip: !process.env.TEST_LOCAL },
  async (t) => {
    const url = "http://127.0.0.1:8000";
    let cookie = "";
    async function post(path, body) {
      const multipart = body instanceof FormData;
      const r = await fetch(url + path, {
        method: "POST",
        headers: {
          cookie,
          ...(multipart ? {} : { "Content-Type": "application/json" }),
        },
        body: multipart ? body : JSON.stringify(body),
      });
      if (r.headers.has("set-cookie"))
        cookie = r.headers.get("set-cookie").split(";")[0];
      const data = await r.json();
      assert.ok(r.ok, JSON.stringify(data).slice(0, 200));
      return data;
    }
    await post("/auth/login", { demo: true });
    for (const [agent, prompt] of Object.entries({
      chat: "Answer just the sum of 12 and 14.",
      coding:
        "Build a runnable web app with one red button counting clicks. Output index.html, style.css and script.js as JSON strings.",
      pdf: "A short note on Mars with one section.",
      ppt: "One slide on Mars with two bullets.",
      pdfRag: "What is the warehouse access colour?",
    })) {
      await t.test(agent, async () => {
        const { _id } = await post("/chat/create-conversation", {});
        try {
          const form = new FormData();
          form.append("agent", agent === "pdfRag" ? "auto" : agent);
          form.append("conversationId", _id);
          form.append("prompt", prompt);
          if (agent === "pdfRag")
            form.append(
              "file",
              new Blob(
                [
                  await generatePdf({
                    title: "Warehouse",
                    sections: [
                      {
                        heading: "Access",
                        body: "Warehouse access colour is violet.",
                      },
                    ],
                  }),
                ],
                { type: "application/pdf" },
              ),
              "sample.pdf",
            );
          const { message } = await post("/agent/chat", form);
          assert.equal(message.agent, agent);
          if (agent === "chat") assert.match(message.content, /26/);
          if (agent === "coding")
            assert.ok(
              message.files?.["index.html"],
              message.content.slice(0, 150),
            );
          if (agent === "pdfRag") assert.match(message.content, /violet/i);
          if (["pdf", "ppt"].includes(agent)) {
            const path = message.content.match(
              /\((\/agent\/download\/[^)]+)\)/,
            )[1];
            assert.equal((await fetch(url + path)).status, 401);
            const r = await fetch(url + path, { headers: { cookie } });
            assert.equal(r.status, 200);
            assert.ok(
              Buffer.from(await r.arrayBuffer())
                .toString("ascii", 0, 4)
                .startsWith(agent === "ppt" ? "PK" : "%PDF"),
            );
          }
        } finally {
          await fetch(url + "/chat/delete-conversation/" + _id, {
            method: "DELETE",
            headers: { cookie },
          });
        }
      });
    }
    await post("/auth/logout", {});
  },
);
