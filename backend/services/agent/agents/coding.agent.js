import { ask, parseJSON } from "../config/llmModels.js";
export async function codingAgent(state) {
  const text = await ask(
    "For a runnable web UI return JSON only with three keys index.html, style.css, script.js containing complete standalone vanilla code as strings, no external dependencies. For explanations, debugging and other programming tasks respond in Markdown with fenced examples, complexity and best practices.",
    state,
  );
  let files;
  try {
    files = parseJSON(text);
  } catch {
    return { content: text };
  }
  const keys = ["index.html", "style.css", "script.js"];
  if (!keys.every((k) => typeof files?.[k] === "string"))
    return { content: text };
  return {
    content: "Code generated successfully.",
    files: Object.fromEntries(keys.map((k) => [k, files[k]])),
  };
}
