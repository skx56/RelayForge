import { test } from "node:test";
import assert from "node:assert/strict";
import { generatePdf } from "../backend/services/agent/utils/generatePdf.js";
import { generatePpt } from "../backend/services/agent/utils/generatePpt.js";
import { PDFParse } from "pdf-parse";
test("PDF text round trip", async () => {
  const data = await generatePdf({
    title: "CortexAI",
    sections: [{ heading: "Routing", body: "Conditional edges" }],
  });
  const parser = new PDFParse({ data: new Uint8Array(data) });
  try {
    assert.match((await parser.getText()).text, /Conditional edges/);
  } finally {
    await parser.destroy();
  }
});
test("presentation contains a title slide and content slide", async () => {
  const data = await generatePpt({
    title: "CortexAI",
    slides: [{ heading: "Routing", bullets: ["Chat", "Coding"] }],
  });
  assert.ok(Buffer.from(data).includes("ppt/slides/slide2.xml"));
});
