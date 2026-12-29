# Contributing

What the package does and how it is used is in [README.md](README.md) and [docs/](docs/README.md). Work is tracked in the Jira project `COMPONENT`.

## Set up

You need [mise](https://mise.jdx.dev) (it installs the Node version pinned in `mise.toml`) and, for the service-backed tests, Docker.

```bash
mise install
npm ci --ignore-scripts --registry https://registry.npmjs.org/
npx playwright install chromium   # add --with-deps if system libraries are missing
```

The development dependencies all come from the public registry; no token is needed to install them.

## Checks

These need no services. Tests that need one skip themselves when its variable isn't set.

```bash
npm run lint
npm run lint:deps    # the import layers in dependency-cruiser.cjs
npm run build
npm run test:unit
npm run test:docs    # links in the docs
npm run test:smoke   # the built package under a real Cucumber run
```

## Tests with services

The same images as `.github/workflows/ci.yml`:

```bash
docker run -d --name ctf-postgres -p 127.0.0.1:55440:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ctf_unit postgres:17-alpine
docker run -d --name ctf-redis -p 127.0.0.1:56390:6379 redis:7-alpine
docker run -d --name ctf-valkey -p 127.0.0.1:56393:6379 valkey/valkey:9-alpine
docker run -d --name ctf-wiremock -p 127.0.0.1:58443:8080 wiremock/wiremock:3.13.3
docker run -d --name ctf-mailpit -p 127.0.0.1:58025:8025 -p 127.0.0.1:51025:1025 axllent/mailpit:v1.35
```

| Command | Needs |
|---|---|
| `npm run test:unit` with the variables below | Postgres, Redis, WireMock, Mailpit |
| `VALKEY_URL=redis://localhost:56393 npm run test:valkey` | Valkey |
| `npm run test:parallel` | Postgres, Redis, WireMock |
| `npm run test:playwright-test` | WireMock, Chromium |
| `npm run examples:test` with `DATABASE_URL`, `REDIS_URL` and `WIREMOCK_URL` | Postgres, Redis, WireMock, Chromium, Docker (see [examples](examples/README.md)) |
| `npm run containers:test` | Docker, Chromium; it starts its own services when those three variables are unset |

```bash
export DATABASE_URL=postgres://postgres:postgres@localhost:55440/ctf_unit
export REDIS_URL=redis://localhost:56390
export WIREMOCK_URL=http://localhost:58443
export MAILPIT_URL=http://localhost:58025
export MAILPIT_SMTP=localhost:51025
npm run test:unit
npm run examples:test
```

When done: `docker rm -f ctf-postgres ctf-redis ctf-valkey ctf-wiremock ctf-mailpit`.

## Coverage and security scans

CI fails a pull request when unit test coverage drops below the floors in the `unit-test` job of `.github/workflows/ci.yml`. To see coverage locally, with the services up (without them it reads low):

```bash
npm run test:unit -- --coverage.enabled
```

`.github/workflows/security.yml` scans the git history for secrets and `package-lock.json` for known vulnerabilities. To run both as CI does (Linux, Python 3.11 or newer):

```bash
RUNNER_TEMP=$(mktemp -d) bash .github/actions/gitleaks/scan.sh
RUNNER_TEMP=$(mktemp -d) bash .github/actions/osv-scanner/scan.sh
```

An accepted finding goes in `.gitleaksignore` or `osv-scanner.toml`, with the reason (and, for a vulnerability, an end date).

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org), with the ticket as the scope where there is one: `fix(COMPONENT-12): …`. release-please builds the version and changelog from them: before 1.0, `feat` and `fix` are patch releases and a breaking change is a minor one. `ci`, `docs`, `test` and `chore` don't release on their own.

Branch from `main` and open a pull request. `risk-gate` gives it a tier from the paths it changes ([.github/review-tiers.yml](.github/review-tiers.yml)) and a `risk:tier-N` label:

- tier 0: docs only; merges on green checks.
- tier 1: the default.
- tier 2: sensitive (workflows, the scan actions and their ignore files, release config, publish scripts, `src/support/`); recorded as needing two approvals including a code owner. A maintainer listed there may attest a self-review with the `tier2-self-reviewed` label.

## Releases

1. Merging to `main` opens or updates a release-please pull request with the version bump and changelog.
2. Merging that pull request tags the release. `release.yml` then runs the whole CI and security workflows and, only if both pass, publishes to GitHub Packages and attaches the `dist` tarball to the release.

If the tests or scans fail at that point the tag exists but nothing is published: re-run the failed jobs if it was flaky, otherwise fix it on `main` and release again. Snapshot builds for local use are in [docs/publishing.md](docs/publishing.md).
