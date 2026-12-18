import axios from "axios";
import { hosted, unavailable } from "../config/local.js";
import { ask } from "../config/llmModels.js";
import { saveDownload } from "../utils/downloads.js";
export async function visionAgent(state) {
  if (!hosted)
    unavailable(
      "Image generation is disabled in local mode. No credits were spent.",
    );
  const prompt = await ask(
    "Rewrite the user request as a vivid, precise image generation prompt. Return only that prompt.",
    state,
  );
  const base =
    process.env.IMAGE_ENDPOINT || "https://image.pollinations.ai/prompt/";
  const { data, headers } = await axios.get(base + encodeURIComponent(prompt), {
    responseType: "arraybuffer",
    timeout: 90000,
    maxContentLength: 16000000,
    headers: process.env.IMAGE_API_KEY
      ? { Authorization: "Bearer " + process.env.IMAGE_API_KEY }
      : {},
  });
  const type = headers["content-type"].split(";")[0];
  if (!["image/png", "image/jpeg", "image/webp"].includes(type))
    throw new Error("Invalid image response");
  return saveDownload(state.userId, data, type.split("/")[1], type);
}
