# Clarify Web (`clarify-web`)

Zero-JS-by-default bilingual (`vi` / `en`) SEO landing page, native Retina `<video>` app showcase, Three.js 3D optical lens backdrop, and GSAP choreography for **Clarify** (native Swift 6 system cleaner, security auditor, Storage Map, and menu bar companion for macOS 26+).

## Stack

- **Astro 7.4** (`output: "static"`, prerendering `/vi`, `/en`, `/[locale]/features`, `/[locale]/features/[slug]`, `/sitemap.xml`, `/robots.txt` with 0 KB JS for static sections)
- **React 19.3 Islands + Native Retina App Videos** (`public/videos/{vi,en}/*.mp4` + `*-poster.png` exported offscreen from `Clarify.app` via `make -C ../app showcase-videos`): interactive 10-module Home stage explorer (`HomeStageExplorerIsland`), `/[locale]/features` Bento hub, native `<video muted loop playsInline>` playback in `ShowcasePlayer` with Play/Pause, lazy poster images and a video source that is only set once the player nears the viewport
- **Three.js 0.187 + GSAP 3.15 (`ScrollTrigger`)**: interactive 3D optical aperture backdrop (`OpticalPrismCanvasIsland`, `src/lib/three-optical-scene.ts`) behind Hero and Features Hub with automatic offscreen pause and graceful WebGL fallback, paired with GSAP `ScrollTrigger` 3D stage elevation, architecture cascade, `gsap.quickTo` Bento micro-tilt, and `prefers-reduced-motion: reduce` support (`GsapMotionEnhancerIsland`, `src/lib/gsap-choreography.ts`)
- **Tailwind CSS 4.3 + TypeScript**: Apple Clean Light & Frosted Glass outer design system (`#F5F5F7` canvas, `#FFFFFF` frosted cards, `#1D1D1F` Apple Ink, `#0071E3` brand accent, bespoke `IconCatalog` SVG glyphs, zero-JS `<details>` mobile nav) unified with Switchboard Web
- **Vitest + Testing Library**: bilingual schema parity, truthful product copy guardrails, SEO/JSON-LD/sitemap verification, native `<video>` & Three.js/GSAP island behavior, >= 98% V8 coverage across all 4 metrics, and Docker/GHCR checks

## Local Development

```bash
pnpm install
pnpm dev              # http://localhost:4321 -> /vi
make check            # lint + typecheck + test + static build
```

## Production Docker (`nginx/nginx-unprivileged:1.30-alpine`) & GHCR Releases

The production container builds static HTML/CSS/JS in `node:24-alpine` (on the build machine's platform) and serves `dist/` from `nginx/nginx-unprivileged:1.30-alpine`, the stable nginx line, both pinned by digest and kept current by Dependabot. The older `nginxinc/` namespace no longer receives updates. nginx runs as uid 101 on port `8080` with a `/api/health` endpoint, and the image holds no Node runtime or source code. Most of the image is the ~70 MB of showcase videos in `public/videos`; measure it with `docker image ls` after a build. HTML is served with `Cache-Control: no-cache`, hashed `/_astro/` assets as immutable for a year, and `/videos/` for 7 days.

```bash
# Build the image locally, run it and check health, cache headers and the non-root user (never pushes):
./scripts/smoke-image.sh
```

```bash
# Preview resolved tags and the multi-arch buildx command. With --push the script requires a clean
# working tree and HEAD tagged v<version>; latest and X.Y move only for the highest v* tag, and a real
# push also refuses a version that already exists on the registry (skipped in --dry-run):
./scripts/release-ghcr.sh v0.1.0 --push --dry-run

# Push from the owner's machine (VERSION is required); CI only checks and never pushes an image:
make ghcr-push VERSION=0.1.0

# Build local Docker image:
make docker-build VERSION=0.1.0

# Deploy on server with compose.yaml:
IMAGE_TAG=0.1.0 HOST_PORT=4321 docker compose pull
IMAGE_TAG=0.1.0 HOST_PORT=4321 docker compose up -d
curl -fsS http://127.0.0.1:4321/api/health
```

## Checks and CI

`make check` runs lint, `astro check` and `tsc`, the build, the tests with V8 coverage and the tests of the built pages.
CI (`.github/workflows/ci.yml`) runs it on every push and pull request to `develop` and `main`, then the GHCR dry run for
the version in `package.json` and `./scripts/smoke-image.sh`. It only reads the repository: no workflow logs in to a
registry or pushes an image. Dependabot proposes updates to the npm packages, the Docker base images and the workflows'
actions every week ([`.github/dependabot.yml`](.github/dependabot.yml)).

## Contributing

Bug reports, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to report a problem,
set up the site and send a change, and everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md). What
changed in each release is in the [changelog](CHANGELOG.md). The Clarify app lives in
[its own repository](https://github.com/lucasvu1302/clarify).

## License

The site's code is available under the [MIT License](LICENSE), © 2026 Lucasvu Labs, except
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), which is the Contributor Covenant 2.0 under its own licence, CC BY 4.0.

The licence covers neither the Clarify name nor its artwork and copy: the app icon (`public/icon.svg`), the showcase
videos and posters in `public/videos/` and the site's written copy in Vietnamese and English are © 2026 Lucasvu Labs, all
rights reserved, while the icons and names of other apps that appear in the videos and posters belong to their owners.
A fork or a copy that you publish needs a name, an icon and words of its own.
