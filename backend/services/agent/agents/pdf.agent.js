import { ask, parseJSON } from "../config/llmModels.js";
import { generatePdf } from "../utils/generatePdf.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
export async function pdfAgent(state) {
  const data = parseJSON(
    await ask(
      "Write a complete document. Return only JSON with title and sections (array of objects with heading and body strings). Use plain text.",
      state,
    ),
  );
  return uploadToS3(await generatePdf(data), "pdf", "application/pdf");
}
