import { webFormat } from "../config/formats.js";
import { ask, parseJSON } from "../config/llmModels.js";
const intents = [
  "CODE_GENERATION",
  "EXPLANATION",
  "DEBUGGING",
  "OPTIMIZATION",
  "CONVERSION",
  "DOCUMENTATION",
  "REVIEW",
];
export async function codingAgent(state) {
  const decision = await ask(
    "Classify the request as one of " +
      intents.join(", ") +
      ". Use CODE_GENERATION when asked to build something. Reply with the label alone.",
    { prompt: state.prompt },
    false,
    { type: "string", enum: intents },
  );
  const intent =
    intents.find((label) => decision.toUpperCase().includes(label)) ||
    "EXPLANATION";
  const web =
    /\b(website|web ?app|html|webpage|landing page|dashboard|calculator|clone|navbar|browser|css|web ui)\b/i.test(
      state.prompt,
    );
  const runnable =
    web &&
    (intent === "CODE_GENERATION" ||
      /^\s*(build|create|generate|make)\b/i.test(state.prompt));
  if (!runnable) {
    return {
      content: await ask(
        "Coding task: " +
          intent +
          ". Respond in Markdown. Include runnable fenced examples where useful. Explain the approach, complexity, trade-offs and best practices.",
        state,
      ),
    };
  }
  const text = await ask(
    "Build a functional standalone web application. Return only a JSON object with index.html, style.css, script.js as complete code strings. Put markup, styles and logic in separate files. Do not use external dependencies.",
    state,
    false,
    webFormat,
  );
  let files;
  try {
    files = parseJSON(text);
  } catch {
    return { content: text };
  }
  const keys = ["index.html", "style.css", "script.js"];
  if (!keys.every((key) => typeof files?.[key] === "string"))
    return { content: text };
  return {
    content: "Code generated successfully.",
    files: Object.fromEntries(keys.map((k) => [k, files[k]])),
  };
}
