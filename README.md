# grow-web

The web frontend of **Grow**, Alcance Technologies' online course platform.
One Next.js 16 app (App Router, React 19, Tailwind CSS 4, webpack build) serves two hosts:

| Host | Purpose |
|---|---|
| [grow.alcance.ng](https://grow.alcance.ng) — "the hub" | Catalogue, course pages, sign-in, checkout, member / tutor / admin / super-admin dashboards |
| [lms.alcance.ng](https://lms.alcance.ng) — "the LMS" | The learning area (lesson player). Course content is only served here |

All data comes from the backend, **grow-be** (NestJS + Prisma), at `https://grow-api.alcance.ng/api/v1`.
The browser never calls grow-be directly: it calls same-origin `/api/*` route handlers, which add the
server-only API key and the session token.

## Quick start

```bash
pnpm install
# create .env.local — see docs/OPERATIONS.md for every variable (API_BASE_URL, API_KEY, ...)
pnpm dev          # http://localhost:3002
pnpm build        # production build (webpack)
```

Node 20 (production runs 20.20.2) and pnpm. `pnpm lint` is currently broken on `main`
(the jsx-a11y config isn't flat-config compatible) — see [docs/ARCHITECTURE.md §12](docs/ARCHITECTURE.md#12-observations-and-gotchas).

## Documentation

Start at **[docs/README.md](docs/README.md)**. The main guides:

| Doc | What's in it |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System context, host routing (hub vs LMS), sessions and auth, RBAC, the `/api` BFF layer, feature areas, security headers/CSP, SEO, PWA status, analytics |
| [docs/PAGES.md](docs/PAGES.md) | Every route: URL, host, role, server/client, what it calls |
| [docs/OPERATIONS.md](docs/OPERATIONS.md) | Env vars, local dev, build gotchas, deploy (server + Vercel), nginx scripts, runbooks |

Backend docs live in the grow-be repo: `grow-be/docs/`.

## Deploying (short version)

`pnpm run deploy` — refuses a dirty working tree, runs the secret scan, builds, and ships to the
production server (PM2 behind nginx and Cloudflare). If grow-be changed an API or auth contract,
**deploy grow-be first**. After any dependency change, run the pnpm 12 release-age lockfile check
first. Details and runbooks: [docs/OPERATIONS.md](docs/OPERATIONS.md#3-deployment).

## Secret scanning

`pnpm run scan:secrets` scans every tracked file for high-confidence secret
patterns (private keys, AWS keys, Paystack/Stripe `sk_live_`/`sk_test_` keys,
Flutterwave secret keys, long literal values assigned to `*SECRET*`/`*KEY*`
names, `x-api-key` and `Bearer` values, tracked `.env` files). It prints
`file:line` and the pattern name, never the value, and exits 1 on a finding.
False positives go in `.secret-scan-allowlist`, one per line with a reason.

`pnpm run deploy` runs it before the build, and refuses to deploy while the
working tree has uncommitted changes or untracked files that are not ignored.
It never commits for you.

To block secrets at commit time in your clone, install the repo hook (the
global hooks dir passes through to it):

```bash
cp scripts/git-hooks/pre-commit "$(git rev-parse --git-common-dir)/hooks/pre-commit"
chmod +x "$(git rev-parse --git-common-dir)/hooks/pre-commit"
```
