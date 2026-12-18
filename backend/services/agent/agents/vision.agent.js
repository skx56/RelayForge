import axios from "axios";
import { ask } from "../config/llmModels.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
export async function visionAgent(state) {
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
  return uploadToS3(data, type.split("/")[1], type);
}
