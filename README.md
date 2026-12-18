# CortexAI

A multi-agent chat platform reconstructed for interview practice from [part one](https://youtu.be/HqXltXGn16E) and [part two](https://youtu.be/dhE8LXKRR_s). The [chapter guide](INTERVIEW.md) connects video timestamps to source files and practice questions.

React, Redux Toolkit and Tailwind power the chat UI. The Express gateway routes requests to authentication, conversation, agent and billing services. LangGraph chooses a specialist for each request. MongoDB stores users, conversations and payments. Redis handles sessions, memory and rate limits.

## Local demo

Use Node.js 24+ and Docker Compose. Start in the repository root.

```sh
cp .env.example .env
npm ci
docker compose up -d mongo redis qdrant
npm run dev
```

Open [localhost:5173](http://localhost:5173), select **Local demo**, then send a prompt in Auto or Chat. Without a model key the demo echoes your message so you can exercise persistence and routing. The demo shares a single user across sessions. Keep it on localhost.

Alternatively, after copying the environment file, run `docker compose up --build` and open [localhost:8000](http://localhost:8000). Use one startup method at a time.

## Configure the integrations

Set both demo flags to false before adding real credentials. Restart the processes after editing the root environment file. Rebuild containers for changes to Vite variables. Use the host development workflow for Firebase application credentials, or mount the credentials file into the auth container read-only and set its container path.

| Feature | Configuration |
|---|---|
| Google sign-in | Enable Google in Firebase Authentication. Set all three VITE_FIREBASE variables and point GOOGLE_APPLICATION_CREDENTIALS to the Admin SDK key outside this checkout. |
| Chat, routing, coding | GROQ_API_KEY or GOOGLE_API_KEY. Override the model names if necessary. |
| Web search | TAVILY_API_KEY and a chat model. |
| PDF questions | GOOGLE_API_KEY for embeddings, a chat model and Qdrant. Attach a text PDF up to 8 MiB. |
| Image analysis | GOOGLE_API_KEY and a PNG or JPEG attachment. |
| Generated PDF, PPTX and images | A text model, AWS_REGION, AWS_BUCKET_NAME and S3 credentials with object read/write access. Set a bucket lifecycle policy for cleanup. Image generation also uses a configurable Pollinations endpoint and optional bearer key. |
| Test billing | RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from a test account. Checkout rejects live keys. |

Prompts, uploaded text and images can reach the configured external providers. Only use content you intend to share. Keep private keys out of VITE variables. The example contains no working credentials.

## Checks

Run `npm run build` and `npm test`. With the local demo services running and no live credentials, run `TEST_API=1 npm test` to include the HTTP workflow and Redis limits. The integration test consumes one demo credit.

The gateway listens on 8000, auth on 8001, chat on 8002, agents on 8003 and billing on 8004. The local configuration is for study and development. Hosted deployment is outside the two linked tutorials.
