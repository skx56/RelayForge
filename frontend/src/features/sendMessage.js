import api from "../utils/axios";
export default async function sendMessage({
  conversationId,
  prompt,
  agent,
  file,
}) {
  const body = new FormData();
  for (const [key, value] of Object.entries({ conversationId, prompt, agent }))
    body.append(key, value);
  if (file) body.append("file", file);
  return (await api.post("/agent/chat", body)).data;
}
