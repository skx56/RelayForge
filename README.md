# Syntra AI

Syntra AI is a multi-agent workspace for chat, code previews, PDF questions, web search, image analysis, image generation and downloadable PDF and PowerPoint files. LangGraph routes each request to a specialist. MongoDB stores conversations and billing records. Redis manages sessions, recent messages, rate limits and temporary downloads. Qdrant retrieves relevant PDF passages.

## Run locally

Use Docker Desktop with Compose and a running Ollama installation. Run these commands from the project root, skipping the copy if you already have a configured environment.

```sh
cp .env.example .env
ollama pull llama3.2:3b
ollama pull all-minilm
docker compose build gateway
docker compose up -d --no-build --wait
```

Open [Syntra AI](http://localhost:8000), select **Local demo**, then ask a question. Try Coding with “Build a calculator web app” or attach a PDF and ask about its contents. The demo shares one local account. Keep the gateway on loopback. Stop with `docker compose down`.

Use the sun or moon button on the sign-in screen or in the chat header to switch themes. Syntra AI starts in dark mode and remembers the selection in your browser. The existing Compose project and database names are retained to preserve local data.

The demo uses local inference, skips credit deductions and requires no paid API key. File links expire after ten minutes. An optional local vision model can be selected through OLLAMA_VISION_MODEL. Search and image generation require hosted services. Voice dictation uses your browser's speech recognition provider when you activate the microphone.

For development with Node.js 24+, stop the full stack, start just the dependencies with `docker compose up -d mongo redis qdrant`, then run `npm ci` and `npm run dev`. Open [the development client](http://localhost:5173).

## Gateway rate limits

Every gateway replica must use the same REDIS_URL as the auth service. Each accepted request occupies one slot for GATEWAY_WINDOW_SECONDS (default 60). A Redis script removes expired entries, checks capacity and records the request atomically before proxying.

| Routes | Shared allowance | Setting |
| --- | --- | --- |
| /auth/* including login, logout and session checks | 60 per client IP | GATEWAY_AUTH_LIMIT |
| /agent/* including POST /agent/chat | 20 per authenticated user across devices and agent types | GATEWAY_AGENT_LIMIT |

The gateway resolves the session cookie through Redis. Missing or expired sessions return 401. Read-only downloads and health probes bypass the agent counter. Specialist limits still apply inside the agent service. A request admitted at the gateway counts even if the downstream service rejects it.

Responses include X-RateLimit-Limit and X-RateLimit-Remaining. Gateway throttling returns 429 and Retry-After in seconds. An unavailable Redis limiter returns 503.

By default the gateway uses the socket peer address. Behind a reverse proxy, set GATEWAY_TRUSTED_PROXIES to a comma-separated list of trusted proxy addresses or CIDRs. For an ALB behind CloudFront, include the actual proxy hops, restrict direct access to the gateway, and forward X-Forwarded-For. Otherwise clients can share a proxy's allowance. Keep the list empty on direct connections.

## Tests

Run `npm ci`, `npm run build` and `npm test`. With the demo stack and the two Ollama models running, use `TEST_API=1 TEST_LOCAL=1 npm test` to run integration checks against the local services. These create temporary conversations. The CI job leaves OLLAMA_MODEL empty to exercise the HTTP flow without downloading models.

## Optional providers

Set DEMO_MODE and VITE_DEMO_MODE to false for authenticated use. Rebuild the frontend after changing any VITE variable. Never store server secrets in a VITE variable or a tracked file.

- Enable Firebase Google authentication. Configure VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN and VITE_FIREBASE_PROJECT_ID. Provide FIREBASE_SERVICE_ACCOUNT_JSON privately to the auth process or use application default credentials.
- Set ALLOW_HOSTED=true only if you intend to use external services. Configure GROQ_API_KEY or GOOGLE_API_KEY for generation, GOOGLE_API_KEY for embeddings and image analysis, TAVILY_API_KEY for search and IMAGE_ENDPOINT with an optional IMAGE_API_KEY for image generation.
- Configure AWS_REGION and AWS_BUCKET_NAME to opt into S3 downloads. Prefer an ECS task role. Configure object expiry separately from signed URL expiry.
- Billing accepts Razorpay test keys only. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to test checkout. A verified purchase replaces the credit balance for 30 days.

## AWS release

The [workflow](.github/workflows/deploy.yml) runs checks on main and pull requests. Publishing requires a manual run on main with **deploy** selected. It uses existing infrastructure and can incur charges. No cloud resources are provisioned by local startup.

1. Prepare an ECS cluster with five Linux x86-64 services. By default the names are syntra-ai-auth, syntra-ai-chat, syntra-ai-agent, syntra-ai-billing and syntra-ai-gateway. Name the corresponding containers auth, chat, agent, billing and gateway. Create matching ECR repositories under syntra-ai/ with those five container names.
2. In the VPC, expose only the gateway through an application load balancer on target port 8000 with health path /healthz. Use private service discovery for AUTH_URL, CHAT_URL, AGENT_URL and BILLING_URL on ports 8001–8004 respectively. The agent also needs CHAT_URL. Restrict service and database security groups to the callers that need them.
3. Configure task secrets for MONGODB_URI and REDIS_URL, using rediss:// for a TLS-enabled Redis endpoint. Set QDRANT_URL and optional QDRANT_API_KEY for the agent. Supply the provider configuration above. Set CLIENT_URL to the exact public HTTPS origin. Keep DEMO_MODE=false and NODE_ENV=production.
4. Set up CloudFront with a private S3 frontend origin, index.html as the root document and a second HTTPS origin for the gateway. Route /auth/*, /chat/*, /agent/* and /billing/* to the gateway. Disable API caching, allow all HTTP methods, forward cookies, query strings and the Origin header, and set an origin timeout suitable for model generation. Authorize the public domain in Firebase.
5. In the GitHub production environment, set secret AWS_ROLE_ARN for an OIDC role restricted to this repository and environment. Grant the role access to push the five images, describe and update the ECS services, register revisions, pass the required task roles, publish frontend assets and invalidate the distribution. Set variables AWS_REGION, ECS_CLUSTER, FRONTEND_BUCKET, CLOUDFRONT_DISTRIBUTION_ID and the three public Firebase variables. SERVICE_PREFIX and ECR_PREFIX override the defaults.
6. Run **Build and deploy** with publishing enabled only after checking provider costs. The release updates the existing task definitions with commit-tagged images, waits for each rollout, then syncs the frontend and invalidates the HTML entry point. A partial rollout may require restoring previous ECS task revisions.
