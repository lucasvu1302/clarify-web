# Local builds default to the package.json version; ghcr-push always needs an explicit VERSION=.
VERSION ?= $(shell node -p "require('./package.json').version")
GHCR_REPO ?= ghcr.io/lucasvu1302/clarify-web
SITE_URL ?= https://clarify.lucasvu.io.vn

.PHONY: dev build lint typecheck test check docker-plan docker-build ghcr-push

dev:
	pnpm dev

build:
	pnpm build

lint:
	pnpm lint

typecheck:
	pnpm typecheck

test: build
	pnpm test:coverage
	pnpm test:dist

check: lint typecheck test

docker-plan:
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)" --push --dry-run

docker-build:
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)"

ghcr-push:
	@case "$(origin VERSION)" in command\ line|environment) ;; *) echo "Set VERSION explicitly, e.g. make ghcr-push VERSION=0.2.0" >&2; exit 1 ;; esac
	./scripts/release-ghcr.sh "$(VERSION)" --repo "$(GHCR_REPO)" --site-url "$(SITE_URL)" --push
