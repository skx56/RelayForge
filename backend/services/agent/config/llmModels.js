import { hosted, localChat } from "./local.js";
import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
export function llm(vision = false) {
  if (!vision && process.env.GROQ_API_KEY)
    return new ChatGroq({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.25,
    });
  return new ChatGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    temperature: 0.25,
  });
}
export async function ask(
  system,
  { history = [], prompt },
  vision = false,
  format,
) {
  const messages = [
    { role: "system", content: system },
    ...history,
    { role: "user", content: prompt },
  ];
  if (!hosted) return localChat(messages, vision, format);
  const preferGemini = Boolean(
    process.env.GOOGLE_API_KEY &&
    (format?.properties?.["index.html"] || system.startsWith("Coding task:")),
  );
  const result = await llm(vision || preferGemini).invoke(messages);
  return result.text;
}
export function parseJSON(text) {
  return JSON.parse(
    (text.match(/\x60\x60\x60json\s*([\s\S]*?)\x60\x60\x60/i)?.[1] || text)
      .trim()
      .replace(/^\x60\x60\x60(?:json)?/i, "")
      .replace(/\x60\x60\x60$/, ""),
  );
}
