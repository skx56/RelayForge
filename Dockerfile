FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS build
COPY frontend frontend
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_DEMO_MODE
RUN npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
COPY --from=dependencies /app/node_modules node_modules
COPY package.json ./
COPY backend backend
USER node
FROM runtime AS application
COPY --from=build /app/frontend/dist frontend/dist
CMD ["node","backend/gateway"]
