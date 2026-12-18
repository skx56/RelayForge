#!/usr/bin/env bash
set -euo pipefail
: "${GITHUB_SHA:?}" "${AWS_REGION:?}" "${ECS_CLUSTER:?}"
prefix=${SERVICE_PREFIX:-relayforge-}
repository=${ECR_PREFIX:-relayforge}
account=$(aws sts get-caller-identity --query Account --output text)
registry="$account.dkr.ecr.$AWS_REGION.amazonaws.com"
aws ecr get-login-password | docker login --username AWS --password-stdin "$registry"
work=$(mktemp -d)
trap 'rm -f "$work"/*.json; rmdir "$work"' EXIT
services=(auth chat billing agent gateway)
# Preserve networking, secrets and sidecars from the currently deployed revisions.
for service in "${services[@]}"; do
  name="$prefix$service"
  image="$registry/$repository/$service:$GITHUB_SHA"
  task=$(aws ecs describe-services --cluster "$ECS_CLUSTER" --services "$name" --query 'services[0].taskDefinition' --output text)
  aws ecs describe-task-definition --task-definition "$task" --query taskDefinition --output json |
    jq -e --arg service "$service" --arg image "$image" '
      if ([.containerDefinitions[]|select(.name==$service)]|length)!=1 then error("Expected one matching container") else . end |
      (.containerDefinitions[]|select(.name==$service).image)=$image |
      del(.taskDefinitionArn,.revision,.status,.requiresAttributes,.compatibilities,.registeredAt,.registeredBy,.deregisteredAt)
    ' > "$work/$service.json"
  docker tag "relayforge-$service:local" "$image"
  docker push "$image"
done
for service in "${services[@]}"; do
  name="$prefix$service"
  revision=$(aws ecs register-task-definition --cli-input-json "file://$work/$service.json" --query taskDefinition.taskDefinitionArn --output text)
  aws ecs update-service --cluster "$ECS_CLUSTER" --service "$name" --task-definition "$revision" --force-new-deployment >/dev/null
  aws ecs wait services-stable --cluster "$ECS_CLUSTER" --services "$name"
  actual=$(aws ecs describe-services --cluster "$ECS_CLUSTER" --services "$name" --query 'services[0].taskDefinition' --output text)
  [[ "$actual" == "$revision" ]] || exit 1
done
