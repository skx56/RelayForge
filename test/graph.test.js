import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGraph } from "../backend/services/agent/graph/graph.js";
import { modes } from "../backend/services/agent/graph/router.js";
import { parseJSON } from "../backend/services/agent/config/llmModels.js";
const graph = buildGraph(
  Object.fromEntries(
    modes.map((mode) => [mode, async () => ({ content: mode })]),
  ),
);
for (const agent of modes)
  test("dispatch " + agent, async () => {
    const output = await graph.invoke({
      agent,
      attachment:
        agent === "pdfRag"
          ? { mimetype: "application/pdf" }
          : agent === "imageAnalyzer"
            ? { mimetype: "image/png" }
            : undefined,
    });
    assert.equal(output.result.content, agent);
  });
test("attachment selects vision", async () => {
  const result = await graph.invoke({
    agent: "chat",
    attachment: { mimetype: "image/png" },
  });
  assert.equal(result.agent, "imageAnalyzer");
});
test("structured response", () =>
  assert.deepEqual(parseJSON('\x60\x60\x60json\n{"answer":42}\n\x60\x60\x60'), {
    answer: 42,
  }));
