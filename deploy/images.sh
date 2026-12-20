#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker build --target runtime -t syntra-ai-runtime:local .
for service in auth chat billing agent gateway; do
  directory="backend/services/$service"
  if [[ $service == gateway ]]; then directory=backend/gateway; fi
  docker build -f "$directory/Dockerfile" -t "syntra-ai-$service:local" .
done
