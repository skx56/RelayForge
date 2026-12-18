import { buildGraph } from "../graph/graph.js";
import { chatAgent } from "../agents/chat.agent.js";
import { searchAgent } from "../agents/search.agent.js";
import { getMemory, saveMemory } from "../config/memory.js";
import { ownedConversation } from "../../chat/controllers/chat.controller.js";
import axios from "axios";
import { fail } from "../../../shared/server.js";
import { redis } from "../../../shared/config/db.js";
import { randomUUID } from "node:crypto";
import { codingAgent } from "../agents/coding.agent.js";
import { pdfAgent } from "../agents/pdf.agent.js";
import { pptAgent } from "../agents/ppt.agent.js";
import { visionAgent } from "../agents/vision.agent.js";
import { imageAnalyzer } from "../agents/imageAnalyzer.agent.js";
import { pdfRag } from "../agents/pdfRag.agent.js";
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentLimit.js";
import { router } from "../graph/router.js";
const graph = buildGraph(
  {
    chat: chatAgent,
    search: searchAgent,
    coding: codingAgent,
    pdf: pdfAgent,
    ppt: pptAgent,
    image: visionAgent,
    imageAnalyzer,
    pdfRag,
  },
  async (state, config) => {
    if (state.agent === "auto" && !state.attachment)
      await checkAgentLimit(state.userId, "chatRouter");
    const route = await router(state);
    await checkAgentLimit(state.userId, route.agent);
    await config.configurable.reserveCredits(route.agent);
    return route;
  },
);
export async function runAgent(req, res) {
  const { conversationId, agent, prompt } = req.body;
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 12000)
    fail(400, "Enter a message up to 12,000 characters");
  await ownedConversation(conversationId, req.user._id);
  const lock = "running:" + conversationId,
    id = randomUUID();
  if (!(await redis.set(lock, id, "EX", 300, "NX")))
    fail(409, "This conversation is still processing");
  let refund;
  try {
    const history = await getMemory(conversationId);
    if (
      req.file &&
      !["application/pdf", "image/png", "image/jpeg"].includes(
        req.file.mimetype,
      )
    )
      fail(415, "Please choose a PDF, PNG or JPEG");
    const state = {
      prompt,
      history,
      agent,
      attachment: req.file,
      userId: String(req.user._id),
    };
    const output = await graph.invoke(state, {
      configurable: {
        reserveCredits: async (mode) => {
          refund = await deductCredits(req.user._id, mode);
        },
      },
    });
    const chatService = process.env.CHAT_URL || "http://127.0.0.1:8002";
    const { data } = await axios.post(
      chatService + "/save-message",
      {
        conversationId,
        prompt,
        attachment: req.file?.originalname,
        assistant: { ...output.result, agent: output.agent },
      },
      { headers: { Cookie: req.headers.cookie }, timeout: 15000 },
    );
    refund = null;
    const { message } = data;
    await saveMemory(conversationId, [
      ...history,
      { role: "user", content: prompt },
      { role: "assistant", content: message.content },
    ]).catch(() => console.warn("Could not refresh conversation cache"));
    res.json(data);
  } catch (error) {
    if (refund) await refund();
    throw error;
  } finally {
    await redis.eval(
      "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0",
      1,
      lock,
      id,
    );
  }
}
