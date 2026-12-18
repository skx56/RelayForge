import "dotenv/config";
export const hosted =
  process.env.ALLOW_HOSTED === "true" && process.env.DEMO_MODE !== "true";
export function unavailable(message) {
  throw Object.assign(new Error(message), { status: 503, expose: true });
}
export async function localRequest(path, model, input) {
  const url = new URL(
    "/api/" + path,
    process.env.OLLAMA_URL || "http://127.0.0.1:11434",
  );
  if (
    !["127.0.0.1", "localhost", "host.docker.internal", "ollama"].includes(
      url.hostname,
    ) ||
    url.protocol !== "http:" ||
    !model ||
    /cloud/i.test(model)
  ) {
    unavailable("Choose an installed local Ollama model.");
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, ...input }),
      redirect: "error",
      signal: AbortSignal.timeout(100000),
    });
    if (response.ok) return await response.json();
  } catch {}
  unavailable(
    "Local model unavailable. Check Ollama and the installed model " +
      model +
      ".",
  );
}
export async function embed(input) {
  return (
    await localRequest(
      "embed",
      process.env.OLLAMA_EMBED_MODEL || "all-minilm",
      { input },
    )
  ).embeddings;
}
export async function localChat(messages, vision, format) {
  const model = vision
    ? process.env.OLLAMA_VISION_MODEL
    : process.env.OLLAMA_MODEL;
  if (!model)
    unavailable(
      vision
        ? "Image analysis requires a local vision model."
        : "Configure OLLAMA_MODEL to enable local generation.",
    );
  const normalized = messages.map((m) =>
    Array.isArray(m.content)
      ? {
          role: m.role,
          content: m.content[0].text,
          images: [m.content[1].image_url.url.split(",")[1]],
        }
      : m,
  );
  const data = await localRequest("chat", model, {
    messages: normalized,
    stream: false,
    format,
    options: { temperature: 0.2 },
  });
  return data.message.content;
}
