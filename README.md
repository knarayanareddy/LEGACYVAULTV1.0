# LEGACYVAULT

LegacyVault is a Solana-native digital estate executor. An owner creates a
programmable inheritance plan for digital assets. An on-chain vault and a
time-delayed unlock process release assets to beneficiaries.

## Repository layout

| Path | Purpose |
|---|---|
| `legacyvault/` | Anchor program, tests, and program scripts. |
| `api/` | Fastify API gateway (auth, vaults, documents, transactions). |
| `indexer/` | Event indexer and webhook ingestion. |
| `dashboard/` | Owner dashboard (Vite + React). |
| `build-legacyvault-showcase-website/` | Static showcase site. |
| `infra/` | Docker Compose and observability configuration. |
| `build*.md`, `completedoc.md` | Historical build notes. |

## Local setup

Requirements: Node.js 22+ and npm. Each service has its own `package.json` and
lockfile.

```bash
# API
cd api
npm ci --legacy-peer-deps
cp .env.example .env        # edit values
npm run build
npm test

# Dashboard
cd ../dashboard
npm ci --legacy-peer-deps
npm test -- --run

# Indexer
cd ../indexer
npm ci --legacy-peer-deps
npm test

# Anchor program (needs Solana/Anchor toolchain)
cd ../legacyvault
anchor build
anchor test
```

CI (`.github/workflows/test.yml`) runs Anchor, API, dashboard, and indexer
jobs. It uses SHA-pinned actions, read-only permissions, concurrency limits,
and timeouts. A separate workflow deploys the showcase site to GitHub Pages.

## Configuration

See `api/.env.example` and `infra/.env.example`. Important variables:

- `HOST`: API bind address. Defaults to `127.0.0.1`; set `0.0.0.0` only in a
  container or behind a trusted proxy.
- `TRUST_PROXY`: set `true` only when a trusted reverse proxy sets
  `X-Forwarded-For`. Forwarded headers are ignored otherwise.
- `SOLANA_CLUSTER` / `SOLANA_RPC_ENDPOINT`: default to `devnet`.
- `DATABASE_URL`, `REDIS_URL`: Postgres and Redis connection strings.
- `JWT_SECRET`, `JWT_REFRESH_SECRET`: must be different and at least 32
  characters in production. The API fails to start in production if secrets,
  database URL, or program ID are missing or placeholders.
- `PROGRAM_ID`: deployed Anchor program ID.
- `ENABLE_DEMO_TOKEN`: development-only opt-in for the `demo_token` static JWT.
  It is always rejected when `NODE_ENV=production`.

## Security notes

- Only the vault owner can upload, confirm, or delete documents for a vault.
- Keep `.env` files out of Git and use a secret manager in production.
- Do not commit logs, build output, local keypair paths, or scratch files.
- Use devnet for development. Mainnet requires explicit review.

## Follow-ups

- Resolve remaining dependency advisories in `api/`, `dashboard/`, and `indexer/`
  (some require major upgrades).
- Add full end-to-end tests for SIWS nonce lifecycle, document ownership, and
  rate-limit behavior.
- Review and refresh the legacy build notes under `build*.md`.
