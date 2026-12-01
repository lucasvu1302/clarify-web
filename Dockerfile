# syntax=docker/dockerfile:1
# The static build does not depend on the target architecture: run it once on the build machine, even for
# multi-arch releases, and let only the nginx stage follow each target platform.
# Base images are pinned by digest; Dependabot (.github/dependabot.yml) proposes the updates.
FROM --platform=$BUILDPLATFORM node:24-alpine@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5 AS builder

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY astro.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src

ARG APP_VERSION=0.1.0
ARG PUBLIC_SITE_URL=https://clarify.lucasvu.io.vn
ENV APP_VERSION=${APP_VERSION}
ENV PUBLIC_SITE_URL=${PUBLIC_SITE_URL}

RUN pnpm build

# nginx 1.30 (stable) from NGINX Inc., built to run without root and listening on 8080. The image comes from the nginx
# namespace on Docker Hub: the older nginxinc one stopped receiving updates in October 2026 and stays at nginx 1.30.6.
FROM nginx/nginx-unprivileged:1.30-alpine@sha256:00dd7b9d89a7683b2681184cbaa9535aa98d93d3a138ddd9ad323a16f000e35c AS runner

ARG APP_VERSION=0.1.0
ARG VCS_REF=local
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="clarify-web" \
      org.opencontainers.image.description="Clarify bilingual Astro static landing page" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.created="${BUILD_DATE}"

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

USER 101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1
