import { Annotation } from "@langchain/langgraph";
export const agentState = Annotation.Root({
  userId: Annotation(),
  prompt: Annotation(),
  history: Annotation(),
  agent: Annotation(),
  attachment: Annotation(),
  result: Annotation(),
});
