import { ask, parseJSON } from "../config/llmModels.js";
import { generatePpt } from "../utils/generatePpt.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
export async function pptAgent(state) {
  const data = parseJSON(
    await ask(
      "Design a presentation. Return JSON only with title and slides (array of objects with heading and bullets, up to five concise strings per slide).",
      state,
    ),
  );
  return uploadToS3(
    await generatePpt(data),
    "pptx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  );
}
