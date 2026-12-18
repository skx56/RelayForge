import { pdfFormat } from "../config/formats.js";
import { ask, parseJSON } from "../config/llmModels.js";
import { generatePdf } from "../utils/generatePdf.js";
import { saveDownload } from "../utils/downloads.js";
export async function pdfAgent(state) {
  const data = parseJSON(
    await ask(
      "Write a complete document. Return only JSON with title and sections (array of objects with heading and body strings). Use plain text.",
      state,
      false,
      pdfFormat,
    ),
  );
  return saveDownload(
    state.userId,
    await generatePdf(data),
    "pdf",
    "application/pdf",
  );
}
