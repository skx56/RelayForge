import { ask } from "../config/llmModels.js";
export async function chatAgent(state) {
  if (
    process.env.DEMO_MODE === "true" &&
    !process.env.OLLAMA_MODEL &&
    !process.env.GROQ_API_KEY &&
    !process.env.GOOGLE_API_KEY
  )
    return {
      content:
        "Local demo · Received **" +
        state.prompt +
        "**. Set OLLAMA_MODEL for live local answers.",
    };
  return {
    content: await ask(
      "You are RelayForge. Answer in clear Markdown. Use fenced code with language names and tables when helpful.",
      state,
    ),
  };
}
