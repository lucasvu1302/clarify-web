# Contributing to Clarify Web

Thanks for helping make Clarify's website better. Bug reports, ideas and pull requests are all welcome.

This repository holds the bilingual (Vietnamese and English) landing site. Problems with the Clarify app itself belong
in [its own repository](https://github.com/lucasvu1302/clarify).

## Report a bug or suggest a change

- [Open an issue](https://github.com/lucasvu1302/clarify-web/issues/new): say which page, which language and what you
  expected. Search the open issues first.
- Found a security problem? Report it privately with **Report a vulnerability** on the repository's Security tab, never
  in a public issue.

## Make a change

1. For anything bigger than a small fix, open an issue first so we can agree on the approach.
2. Fork the repository and branch from `develop`. `main` holds only releases.
3. Install Node.js 24, the version CI and the Docker image use, then run `corepack enable` so pnpm comes in the version
   `package.json` names, `pnpm install --frozen-lockfile` and `pnpm dev` for the site on http://localhost:4321.
4. Run `make check`: lint, type checks, the build, the tests with coverage and the tests of the built pages. If you
   changed the `Dockerfile`, `nginx/` or `compose.yaml`, also run `./scripts/smoke-image.sh` (it needs Docker). CI runs
   the same checks on your pull request.
5. Open the pull request against `develop` and fill in its checklist.

## House rules

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `build:`,
  `ci:`, `chore:` …
- **Both languages.** Every page exists in Vietnamese and English and says the same thing; `src/data/validate.ts`
  checks this at build time.
- **Only true claims.** Every claim about Clarify matches what the app does; `src/data/validate.ts` and the tests reject
  claims it does not make good on.
- **No tracking, no third-party scripts.** Pages load only the site's own files, and sections without an island ship
  no JavaScript.
- **Accessible to everyone.** Keyboard and screen reader use keep working, text meets WCAG AA contrast, and motion
  respects the reduced-motion setting.
- **Changes visitors can see** get a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
- **No new dependency**, whether a package or a tool, before we agree on it in an issue. Dependabot proposes version
  updates every week.

## License

By contributing, you agree that your contributions are available under the [MIT License](LICENSE), like the rest of the
site's code.

Everyone who takes part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
