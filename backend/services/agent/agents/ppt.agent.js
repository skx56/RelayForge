import { pptFormat } from "../config/formats.js";
import { ask, parseJSON } from "../config/llmModels.js";
import { generatePpt } from "../utils/generatePpt.js";
import { saveDownload } from "../utils/downloads.js";
export async function pptAgent(state) {
  const data = parseJSON(
    await ask(
      "Design a presentation. Return JSON only with title and slides (array of objects with heading and bullets, up to five concise strings per slide).",
      state,
      false,
      pptFormat,
    ),
  );
  return saveDownload(
    state.userId,
    await generatePpt(data),
    "pptx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  );
}
