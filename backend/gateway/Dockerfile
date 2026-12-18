ARG BASE=relayforge-runtime:local
FROM ${BASE}
ENV NODE_ENV=production BIND_HOST=0.0.0.0 DEMO_MODE=false
EXPOSE 8000
CMD ["node","backend/gateway"]
