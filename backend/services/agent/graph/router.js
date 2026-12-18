import { ask } from "../config/llmModels.js";
const selectable = ["chat", "coding", "search", "pdf", "ppt", "image"];
export const modes = [...selectable, "imageAnalyzer", "pdfRag"];
export async function router(state) {
  if (state.attachment)
    return {
      agent:
        state.attachment.mimetype === "application/pdf"
          ? "pdfRag"
          : "imageAnalyzer",
    };
  if (selectable.includes(state.agent)) return { agent: state.agent };
  if (
    process.env.DEMO_MODE === "true" &&
    !process.env.OLLAMA_MODEL &&
    !process.env.GROQ_API_KEY &&
    !process.env.GOOGLE_API_KEY
  )
    return { agent: "chat" };
  const route = (
    await ask(
      "Choose a single lowercase word for the latest request. coding builds web apps, search finds current information, pdf creates a document, ppt creates slides, image generates art, chat covers everything else including code explanations.",
      state,
    )
  )
    .trim()
    .toLowerCase();
  return { agent: selectable.includes(route) ? route : "chat" };
}
