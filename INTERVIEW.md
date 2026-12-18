# CortexAI walkthrough

This is an independent reconstruction based on the tutorials’ chapter lists, automated captions and sampled screen frames. Use the links to compare the instructor’s implementation with this one.

## Part one

| Video | Code to follow | Question to practice |
|---|---|---|
| [16:29 · Services](https://youtu.be/HqXltXGn16E?t=989) | [Gateway](backend/gateway/index.js) and [server](backend/shared/server.js) | Why expose a single origin to the browser? |
| [52:05 · Authentication](https://youtu.be/HqXltXGn16E?t=3125) | [Firebase client](frontend/src/utils/firebase.js) → [auth controller](backend/services/auth/controllers/auth.controller.js) | What is the difference between an ID token and a session ID? |
| [1:55:55 · Sessions](https://youtu.be/HqXltXGn16E?t=6955) | [Session middleware](backend/shared/middlewares/isAuth.js) | How does logout revoke an existing cookie? |
| [2:36:46 · Redux](https://youtu.be/HqXltXGn16E?t=9406) | [Store](frontend/src/redux/store.js) | Which actions invalidate the displayed messages? |
| [3:08:06 · Chat](https://youtu.be/HqXltXGn16E?t=11286) | [Chat controller](backend/services/chat/controllers/chat.controller.js) | Why check the conversation owner on every request? |
| [4:14:11 · LangGraph](https://youtu.be/HqXltXGn16E?t=15251) | [State](backend/services/agent/graph/state.js), [router](backend/services/agent/graph/router.js), [conditional edges](backend/services/agent/graph/graph.js) | What happens if the router returns an unknown label? |
| [5:39:17 · Sidebar](https://youtu.be/HqXltXGn16E?t=20357) | [Sidebar](frontend/src/components/Sidebar.jsx) | What changes when a different conversation becomes active? |
| [6:53:01 · Chat UI](https://youtu.be/HqXltXGn16E?t=24781) | [ChatArea](frontend/src/components/ChatArea.jsx) and [ChatInput](frontend/src/components/ChatInput.jsx) | How does the first prompt create a conversation? |
| [7:59:36 · Memory](https://youtu.be/HqXltXGn16E?t=28776) | [Memory](backend/services/agent/config/memory.js) | Why bound the context to 20 messages? What happens on a cache miss? |
| [9:16:12 · Search](https://youtu.be/HqXltXGn16E?t=33372) | [Search agent](backend/services/agent/agents/search.agent.js) | How can search content influence the model? |
| [9:55:21 · Rendering](https://youtu.be/HqXltXGn16E?t=35721) | [MessageBubble](frontend/src/components/MessageBubble.jsx) and [CodeBlock](frontend/src/components/CodeBlock.jsx) | Why keep raw HTML disabled in Markdown? |

A useful trace starts with the browser’s session cookie. Redis maps that opaque value to the user. MongoDB stores the conversation, its owner, and each message. The agent service checks ownership before reading memory. A conditional graph edge runs one selected agent. The chat service saves the exchange, and Redis keeps a bounded copy for the next turn. A missing cache entry falls back to MongoDB.

## Part two

| Video | Code to follow | Question to practice |
|---|---|---|
| [0:45 · Coding](https://youtu.be/dhE8LXKRR_s?t=45) | [Coding agent](backend/services/agent/agents/coding.agent.js) | How does a code explanation differ from a runnable project? |
| [30:38 · Artifacts](https://youtu.be/dhE8LXKRR_s?t=1838) | [ArtifactPanel](frontend/src/components/ArtifactPanel.jsx) | Why isolate generated scripts in an iframe without same-origin access? |
| [1:48:51 · Storage](https://youtu.be/dhE8LXKRR_s?t=6531) | [S3 upload](backend/services/agent/utils/uploadToS3.js) | Why does an expired link leave the underlying object intact? |
| [2:11:11 · Vision](https://youtu.be/dhE8LXKRR_s?t=7871) | [Image generation](backend/services/agent/agents/vision.agent.js) | Which provider turns a text prompt into image bytes? |
| [2:31:35 · PDF](https://youtu.be/dhE8LXKRR_s?t=9095) and [3:13:20 · PPT](https://youtu.be/dhE8LXKRR_s?t=11600) | [PDFKit](backend/services/agent/utils/generatePdf.js) and [PptxGenJS](backend/services/agent/utils/generatePpt.js) | What happens if a model returns malformed JSON? |
| [3:57:25 · Billing](https://youtu.be/dhE8LXKRR_s?t=14245) | [Billing controller](backend/services/billing/controllers/billing.controller.js) | How do signature validation, capture checks and an order ID prevent duplicate credit grants? |
| [5:46:06 · Credits](https://youtu.be/dhE8LXKRR_s?t=20766) | [Credit reservation](backend/services/agent/utils/deductCredits.js) | Why apply the minimum balance condition in the database write? |
| [6:02:13 · Attachments](https://youtu.be/dhE8LXKRR_s?t=21733) | [PDF retrieval](backend/services/agent/agents/pdfRag.agent.js) and [image analysis](backend/services/agent/agents/imageAnalyzer.agent.js) | What do the 1,000-character chunks and 200-character overlap accomplish? |
| [7:46:33 · Responsive UI](https://youtu.be/dhE8LXKRR_s?t=27993) and [8:03:23 · Loading](https://youtu.be/dhE8LXKRR_s?t=29003) | [Styles](frontend/src/index.css) and [loading states](frontend/src/components/LoadingAnimation.jsx) | How does the artifact panel work on a narrow screen? |
| [8:33:24 · Limits](https://youtu.be/dhE8LXKRR_s?t=30804) | [Redis counter](backend/services/agent/config/agentLimit.js) | What race can occur between incrementing a counter and setting its expiry? |

The reconstruction shares one npm lockfile, verifies the session inside each protected service, and reserves credits inside the router. It refunds a failed generation. Uploaded PDFs use a separate temporary Qdrant collection per request. Generated download URLs expire after ten minutes. Reattach a PDF for fresh retrieval.
