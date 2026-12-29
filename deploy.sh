#!/bin/bash

set -e

cd "$(dirname "$0")"

echo "Checking for updated Docker images..."

docker compose -f compose.prod.yml pull backend frontend

echo "Deploying application..."

docker compose -f compose.prod.yml up -d --no-build

echo "Checking backend health..."

curl --fail --retry 15 --retry-all-errors \
  --retry-delay 3 --max-time 5 \
  http://localhost:5001/api/health

echo "Checking frontend..."

curl --fail --silent --output /dev/null \
  http://localhost:8080

echo "Deployment successful!"