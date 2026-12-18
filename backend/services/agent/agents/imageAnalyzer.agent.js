import { ask } from "../config/llmModels.js";
export async function imageAnalyzer(state) {
  const { mimetype, buffer } = state.attachment;
  const prompt = [
    { type: "text", text: state.prompt },
    {
      type: "image_url",
      image_url: {
        url: "data:" + mimetype + ";base64," + buffer.toString("base64"),
      },
    },
  ];
  return {
    content: await ask(
      "Analyze the image and answer the question. Transcribe text faithfully if requested.",
      { ...state, prompt },
      true,
    ),
  };
}
