#!/usr/bin/env bash
# Build and optionally push multi-arch nginx:alpine Docker images of clarify-web to GHCR.
# Usage:
#   ./scripts/release-ghcr.sh <version> [--repo ghcr.io/lucasvu1302/clarify-web] [--platform linux/amd64,linux/arm64] [--site-url URL] [--push] [--dry-run]
set -euo pipefail

cd "$(dirname "$0")/.."

usage() {
  cat <<'EOF'
Usage: ./scripts/release-ghcr.sh <version> [options]

Arguments:
  <version>                 Semantic version (e.g. 0.1.0, v0.1.0, v0.2.0-rc.1)

Options:
  --repo <ghcr-repo>        Container repository (default: ghcr.io/lucasvu1302/clarify-web)
  --platform <platforms>    Target platforms (default: linux/amd64,linux/arm64)
  --site-url <url>          Canonical PUBLIC_SITE_URL baked at build time (default: https://clarify.lucasvu.io.vn)
  --push                    Build and push to GHCR via docker buildx (default builds local current arch unless --push).
                            Requires a clean working tree, HEAD tagged v<version>, and a version not yet on the registry.
  --dry-run                 Print resolved version tags and exact docker buildx command without running Docker
                            (the registry check is skipped; the git checks still run)
  -h, --help                Show this help
EOF
}

if [[ $# -eq 0 ]]; then
  usage >&2
  exit 1
fi

RAW_VERSION=""
REPO="${GHCR_REPO:-ghcr.io/lucasvu1302/clarify-web}"
PLATFORMS="${PLATFORMS:-linux/amd64,linux/arm64}"
SITE_URL="${PUBLIC_SITE_URL:-https://clarify.lucasvu.io.vn}"
PUSH=0
DRY_RUN=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --repo)
      REPO="${2:?missing value for --repo}"
      shift 2
      ;;
    --platform)
      PLATFORMS="${2:?missing value for --platform}"
      shift 2
      ;;
    --site-url)
      SITE_URL="${2:?missing value for --site-url}"
      shift 2
      ;;
    --push)
      PUSH=1
      shift
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [[ -n "$RAW_VERSION" ]]; then
        echo "Unexpected extra argument: $1" >&2
        exit 1
      fi
      RAW_VERSION="$1"
      shift
      ;;
  esac
done

CLEAN_VERSION="${RAW_VERSION#v}"
if [[ ! "$CLEAN_VERSION" =~ ^([0-9]+)\.([0-9]+)\.([0-9]+)(-([0-9A-Za-z.-]+))?$ ]]; then
  echo "Invalid SemVer version '${RAW_VERSION}'. Expected X.Y.Z or vX.Y.Z (e.g. 0.1.0, v0.1.0)." >&2
  exit 1
fi

MAJOR="${BASH_REMATCH[1]}"
MINOR="${BASH_REMATCH[2]}"
PRERELEASE="${BASH_REMATCH[5]:-}"
GIT_SHA="$(git rev-parse --short=7 HEAD 2>/dev/null || echo "local")"
BUILD_DATE="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

if [[ "$PUSH" -eq 1 ]]; then
  # A published tag must come from exactly the reviewed, tagged commit.
  if [[ -n "$(git status --porcelain 2>/dev/null)" ]]; then
    echo "Refusing to push: the working tree has uncommitted changes. Commit or remove them first." >&2
    exit 1
  fi
  if ! git tag --points-at HEAD 2>/dev/null | grep -qx "v${CLEAN_VERSION}"; then
    echo "Refusing to push: HEAD is not tagged v${CLEAN_VERSION}. Tag the release commit first." >&2
    exit 1
  fi
fi

# latest and X.Y move only to the highest stable version among the repository's v* tags,
# so a hotfix of an older line never pulls latest backwards.
HIGHEST_STABLE="$(git tag -l 'v*' 2>/dev/null | sed 's/^v//' | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || true)"
IS_HIGHEST=0
if [[ -z "$HIGHEST_STABLE" ]] || [[ "$(printf '%s\n%s\n' "$CLEAN_VERSION" "$HIGHEST_STABLE" | sort -V | tail -n 1)" == "$CLEAN_VERSION" ]]; then
  IS_HIGHEST=1
fi

TAGS=(
  "${REPO}:${CLEAN_VERSION}"
  "${REPO}:v${CLEAN_VERSION}"
)

if [[ -z "$PRERELEASE" && "$IS_HIGHEST" -eq 1 ]]; then
  TAGS+=(
    "${REPO}:${MAJOR}.${MINOR}"
    "${REPO}:latest"
  )
fi

if [[ "$GIT_SHA" != "local" ]]; then
  TAGS+=("${REPO}:sha-${GIT_SHA}")
fi

TAG_ARGS=()
for tag in "${TAGS[@]}"; do
  TAG_ARGS+=("-t" "$tag")
done

echo "Service:      clarify-web"
echo "Version:      ${CLEAN_VERSION}"
echo "Repository:   ${REPO}"
echo "Platforms:    ${PLATFORMS}"
echo "Site URL:     ${SITE_URL}"
echo "Revision:     ${GIT_SHA}"
if [[ "$PUSH" -eq 1 && "$DRY_RUN" -eq 1 ]]; then
  echo "Registry check: skipped (--dry-run)"
fi
echo "Tags:"
for tag in "${TAGS[@]}"; do
  echo "  - ${tag}"
done

if [[ "$PUSH" -eq 1 ]]; then
  CMD=(
    docker buildx build
    --platform "$PLATFORMS"
    --build-arg "APP_VERSION=${CLEAN_VERSION}"
    --build-arg "PUBLIC_SITE_URL=${SITE_URL}"
    --build-arg "VCS_REF=${GIT_SHA}"
    --build-arg "BUILD_DATE=${BUILD_DATE}"
    "${TAG_ARGS[@]}"
    --push
    .
  )
else
  CMD=(
    docker build
    --build-arg "APP_VERSION=${CLEAN_VERSION}"
    --build-arg "PUBLIC_SITE_URL=${SITE_URL}"
    --build-arg "VCS_REF=${GIT_SHA}"
    --build-arg "BUILD_DATE=${BUILD_DATE}"
    "${TAG_ARGS[@]}"
    .
  )
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "Dry-run command:"
  printf '  %q' "${CMD[@]}"
  echo
  exit 0
fi

if [[ "$PUSH" -eq 1 ]]; then
  # Never overwrite a published version: GHCR tags are mutable. Only a clear "not found" from the registry lets the
  # push go ahead; any other failure (network, 401, 429) stops it, because it proves nothing about the tag.
  if inspect_output="$(docker buildx imagetools inspect "${REPO}:${CLEAN_VERSION}" 2>&1)"; then
    echo "Refusing to push: ${REPO}:${CLEAN_VERSION} already exists on the registry." >&2
    exit 1
  fi
  if ! grep -qiE 'not found|manifest unknown|no such manifest' <<<"$inspect_output"; then
    echo "Refusing to push: could not check whether ${REPO}:${CLEAN_VERSION} exists on the registry: ${inspect_output##*$'\n'}" >&2
    exit 1
  fi
fi

exec "${CMD[@]}"
