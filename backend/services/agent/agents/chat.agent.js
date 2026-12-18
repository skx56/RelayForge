import { ask } from "../config/llmModels.js";
export async function chatAgent(state) {
  if (
    process.env.DEMO_MODE === "true" &&
    !process.env.GROQ_API_KEY &&
    !process.env.GOOGLE_API_KEY
  )
    return {
      content:
        "Local demo · Received **" +
        state.prompt +
        "**. Add an AI key for live answers.",
    };
  return {
    content: await ask(
      "You are CortexAI. Answer in clear Markdown. Use fenced code with language names and tables when helpful.",
      state,
    ),
  };
}
