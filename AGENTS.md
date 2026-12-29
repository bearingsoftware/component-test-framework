# component-test-framework: agent guide

This project follows the Bearing Software baseline at [`bearingsoftware/code-standards`](https://github.com/bearingsoftware/code-standards) (private), cloned beside this repo as `../code-standards`. code-standards is pinned at v1.5.0: read it at that tag (`git -C ../code-standards show v1.5.0:<path>`). Read the baseline first; this file holds only what's specific to this project.

## Baseline

- Cross-cutting: `standards/_cross-cutting.md`
- Architecture: `standards/architecture.md`
- Language: `standards/typescript.md`
- Reviewing a PR: `review/typescript.md`

## This project

- A TypeScript library published to GitHub Packages. The repo is **public**.
- Setup, commands, tests, commits and releases: [CONTRIBUTING.md](CONTRIBUTING.md). Jira project and Confluence space: `COMPONENT`.
- Before a PR: `npm run lint`, `npm run lint:deps`, `npm run build`, `npm run test:unit`, `npm run test:docs`, and `npx prettier --check` on the changed `.ts` files.
- CI gates: the jobs in `.github/workflows/ci.yml` and `security.yml`.

## Project-specific rules

- Consumers depend on the published behaviour, exports map, CLI output and exit codes: don't change them by accident.
- Install from `https://registry.npmjs.org/` only; `package-lock.json` must never name a private proxy.
- Workflows run on GitHub-hosted runners, never self-hosted.
- `.github/actions/` holds copies of code-standards actions, matching v1.5.0 (80e84e2): re-copy them from a named commit or tag, don't edit them here.

## Configs

`dependency-cruiser.cjs` is vendored from v1.5.0, with this repo's layers. `eslint.config.mjs`, `.prettierrc` and `tsconfig.json` are this repo's own.
