#!/usr/bin/env bash
# Build the runtime image for this machine's platform, run it on a local port and check what production relies on:
# /api/health, Cache-Control on HTML, assets and error responses, and nginx running without root.
# Local only: it never logs in, tags a registry image or pushes anything, and it removes its container and image.
# Usage: ./scripts/smoke-image.sh   (SMOKE_PORT overrides the local port, default 18080)
set -euo pipefail

cd "$(dirname "$0")/.."

IMAGE="clarify-web-smoke:local"
NAME="clarify-web-smoke-$$"
PORT="${SMOKE_PORT:-18080}"
BASE="http://127.0.0.1:${PORT}"

cleanup() {
  docker rm -f "$NAME" >/dev/null 2>&1 || true
  docker image rm -f "$IMAGE" >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "smoke: FAIL: $*" >&2
  exit 1
}

echo "smoke: building ${IMAGE}"
docker build --quiet --tag "$IMAGE" . >/dev/null
docker run --detach --name "$NAME" --publish "127.0.0.1:${PORT}:8080" "$IMAGE" >/dev/null

for _ in $(seq 1 30); do
  if curl -fsS "${BASE}/api/health" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

health="$(curl -fsS "${BASE}/api/health")" || fail "/api/health is unreachable"
[[ "$health" == *'"status":"ok"'* ]] || fail "/api/health answered: ${health}"
echo "smoke: ok /api/health"

# The Dockerfile HEALTHCHECK and compose.yaml's healthcheck both run this exact command inside the container.
docker exec "$NAME" wget -qO- http://127.0.0.1:8080/api/health >/dev/null || fail "in-container wget healthcheck failed"
echo "smoke: ok in-container wget healthcheck"

headers_of() {
  curl -sS -o /dev/null -D - "$1" | tr -d '\r'
}

html="$(headers_of "${BASE}/vi")"
grep -qi '^cache-control: no-cache$' <<<"$html" || fail "/vi has no 'Cache-Control: no-cache'"
echo "smoke: ok /vi Cache-Control: no-cache"

chunk="$(docker exec "$NAME" sh -c 'ls /usr/share/nginx/html/_astro | grep "\.js$" | head -n 1')"
[[ -n "$chunk" ]] || fail "no JavaScript chunk in /_astro/"
asset="$(headers_of "${BASE}/_astro/${chunk}")"
count="$(grep -ci '^cache-control:' <<<"$asset" || true)"
[[ "$count" == "1" ]] || fail "/_astro/${chunk} carries ${count} Cache-Control headers"
grep -qi '^cache-control: public, max-age=31536000, immutable$' <<<"$asset" || fail "/_astro/${chunk} is not immutable"
echo "smoke: ok /_astro/<chunk> one immutable Cache-Control"

video="$(headers_of "${BASE}/videos/vi/hero.mp4")"
[[ "$(grep -ci '^cache-control:' <<<"$video" || true)" == "1" ]] || fail "/videos/vi/hero.mp4 Cache-Control count"
echo "smoke: ok /videos/<clip> one Cache-Control"

for path in "/_astro/" "/_astro/missing.js" "/videos/missing.mp4" "/missing-page"; do
  error="$(headers_of "${BASE}${path}")"
  status="$(head -n 1 <<<"$error")"
  [[ "$status" != *" 200"* ]] || fail "${path} answered 200"
  if grep -qi 'immutable\|max-age=604800' <<<"$error"; then
    fail "${path} (${status}) is cacheable"
  fi
done
echo "smoke: ok error responses are not cacheable"

uid="$(docker exec "$NAME" sh -c "awk '/^Uid:/ {print \$2}' /proc/1/status")"
[[ "$uid" == "101" ]] || fail "nginx master runs as uid ${uid}, expected 101"
echo "smoke: ok nginx runs as uid 101"

echo "smoke: PASS"
