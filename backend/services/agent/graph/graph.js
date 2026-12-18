import { StateGraph, START, END } from "@langchain/langgraph";
import { agentState } from "./state.js";
import { router } from "./router.js";
export function buildGraph(agents, route = router) {
  const workflow = new StateGraph(agentState)
    .addNode("router", route)
    .addEdge(START, "router");
  for (const [name, run] of Object.entries(agents)) {
    workflow
      .addNode(name, async (state) => ({ result: await run(state) }))
      .addEdge(name, END);
  }
  workflow.addConditionalEdges(
    "router",
    (state) => state.agent,
    Object.keys(agents),
  );
  return workflow.compile();
}
