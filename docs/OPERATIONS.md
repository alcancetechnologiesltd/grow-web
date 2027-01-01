# grow-web: operations

How to run, build, deploy and operate the Grow frontend. Related docs:
[ARCHITECTURE.md](./ARCHITECTURE.md) explains how the app works,
[PAGES.md](./PAGES.md) is the route-by-route reference, and
[SECURITY.md](./SECURITY.md) and [PLATFORM-HARDENING-PLAN.md](./PLATFORM-HARDENING-PLAN.md)
cover the hardening work.

| | |
|---|---|
| Stack | Next.js 16.5 (App Router, webpack build, React Compiler), React 19.2, Tailwind 4, next-pwa 5.6 |
| Hosts | `grow.alcance.ng` (hub) and `lms.alcance.ng` (learning), served by one app |
| Backend | grow-be at `https://grow-api.alcance.ng/api/v1` |
| Production | Alcance server `164.68.103.109`: PM2 process `grow-web` on port 3002, Node 20.20.2, behind nginx and Cloudflare |
| Also | A Vercel project with the domains `grow.alcance.ng` and `lms.alcance.ng` attached |

---

## 1. Local development

### Requirements

- Node 20. There is no `.nvmrc` or `engines` field. Production runs 20.20.2.
- pnpm. The lockfile is `pnpm-lock.yaml`, and `pnpm-workspace.yaml` carries `allowBuilds` and `overrides`.
- Optional: ImageMagick 7, only for `scripts/make-maskable-icons.sh`.

```bash
pnpm install
cp <your env source> .env.local     # see the variable list below; never commit it
pnpm dev                            # next dev -p 3002 --webpack  → http://localhost:3002
```

`README.md` still contains the create-next-app text, which mentions port 3000 and npm/yarn/bun. The real port is **3002**.

### Environment variables

These are all the variables the code reads (`grep process.env` across `app/`, `lib/`, `proxy.ts`, `next.config.ts` and `scripts/`). Values live in `.env.local` locally, `.env.local` on the server (uploaded by deploy), and the Vercel project settings. **Never commit or paste values.** `.env*` is gitignored except `.env.deploy.example`, and the secret scan flags any tracked env file.

`NEXT_PUBLIC_*` values are inlined into the browser bundle **at build time**. Changing one needs a rebuild and redeploy, not just a restart. Server-only values are read at runtime.

| Variable | Scope | Required | Default in code | Purpose / where read |
|---|---|---|---|---|
| `API_BASE_URL` | server | yes (prod) | `https://grow-api.alcance.ng` | grow-be origin, without `/api/v1`. Used by every `app/api/**` handler, `proxy.ts`, `lib/server-session.ts`, `lib/api-auth.ts`, `lib/catalog.ts` (fallback), `SiteBanner`, `maintenance`, `certificates/[serial]`, `member-area/progress`, and the CSP `connect-src`. |
| `API_KEY` | server | **yes** | none | Sent as `X-API-Key` to grow-be (`lib/backend.ts`), and must equal grow-be's `API_KEY`. Without it the route handlers return 500 "API_KEY missing", and `proxy.ts` cannot check roles or refresh tokens, so every session falls back to the area layouts. |
| `NEXT_PUBLIC_API_BASE_URL` | public (build) | optional | falls back to `API_BASE_URL`, then `https://grow-api.alcance.ng` | Catalogue fetches (`lib/catalog.ts`, `/api/course-search`), the API origin shown on `/su-area/health`, and the CSP `connect-src`. |
| `NEXT_PUBLIC_SITE_URL` | public (build) | optional | `https://grow.alcance.ng` | Canonical URLs, sitemap, robots and OG in `lib/seo.ts`; coupon share links in `/su-area/coupons`. |
| `NEXT_PUBLIC_HUB_URL` | public (build) | optional | `https://grow.alcance.ng` | Where the lms host sends visitors to sign in, and links from the LMS back to the hub (`proxy.ts`, `lib/lms.ts`, `app/lms/layout.tsx`). Also on the cross-site-write allow list. |
| `NEXT_PUBLIC_LMS_URL` | public (build) | optional | `https://lms.alcance.ng` in production, `/lms` in dev | Base for links into the LMS (`lmsCourseUrl`), and the target of the hub's `/lms` → lms-host redirect. In `proxy.ts` it must be an absolute URL, otherwise `https://lms.alcance.ng` is used. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | public (build) | yes for Google sign-in | `""` (button disabled) | Google Identity Services client id (`app/components/GoogleSignInButton.tsx`). The authorised JavaScript origins in Google Cloud must include each host you test on. |
| `NEXT_PUBLIC_GA_ID` | public (build) | optional | a hardcoded GA4 id in `app/analytics/Analytics.tsx` | GA4 measurement id. It loads only after cookie consent (`ga_consent` cookie). |
| `NEXT_PUBLIC_GTM_ID` | public (build) | optional | a hardcoded GTM container id in `app/analytics/Analytics.tsx` | Google Tag Manager container. Empty string disables GTM. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | public (build) | optional | unset (no meta tag) | Search Console verification meta tag (`app/layout.tsx`). |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | public (build) | optional | `help@alcancetech.com` | Support address in the footer, 404, maintenance and legal pages. |
| `NEXT_PUBLIC_APP_VERSION` | public (build) | optional | unset (version comes from the service worker) | Shown and compared by the PWA update prompt (`lib/pwa-version.ts`). |
| `NEXT_DEPLOYMENT_ID` | build | optional | `git rev-parse --short HEAD` | Next's `deploymentId` (`next.config.ts`). See "Build" below. |
| `NODE_ENV` | build/runtime | set by Next | | `production` turns on the service worker build, Secure cookies on localhost, and the absolute LMS URL, and silences debug logging. |
| `PORT` | runtime | set by deploy | 3002 (`pnpm start -p 3002`) | `deploy.sh` exports it for PM2. `pnpm start` passes `-p 3002` explicitly anyway. |

Notes:
- `.env.local` currently also defines **`NEXT_PUBLIC_APP_URL`**, which no code reads. It is safe to drop.
- The deploy scripts read their own variables from `.env.deploy` (see section 3), not from `.env.local`.

### Pointing at a local grow-be

grow-be listens on `PORT` (default **4200**) under the prefix `API_PREFIX` (default `api/v1`) and checks `X-API-Key` against its own `API_KEY`.

```bash
# grow-web/.env.local (names only; fill the values in yourself)
API_BASE_URL=http://localhost:4200
NEXT_PUBLIC_API_BASE_URL=http://localhost:4200
API_KEY=<same value as grow-be's API_KEY>
```

Restart `pnpm dev` after changing these. `NEXT_PUBLIC_*` values are inlined. grow-be's `CORS_ORIGINS` matters only for browser-direct calls. Almost everything goes through this app's `/api/*` handlers server to server, and those calls send no Origin.

If grow-be is not running, `proxy.ts` decides it is unreachable (both `/site/status` and `/health` fail) and serves `/maintenance` for every page. Start grow-be, then wait up to 10 s for the recheck.

### Testing the lms host locally

- **Easiest:** use the `/lms` paths on the hub, for example `http://localhost:3002/lms` and `http://localhost:3002/lms/courses/<id>`. `proxy.ts` redirects `/lms` to the LMS domain only on the live `*.alcance.ng` hub, so localhost serves these pages directly with your localhost sign-in.
- **Host mapping, without a browser:** send a `Host` header with curl or `node:http`. **Node's global `fetch` (undici) drops a custom `Host` header**, so use one of these instead:
  ```bash
  curl -sI -H 'Host: lms.alcance.ng' http://localhost:3002/            # → 307 to <HUB_URL>/auth/login?redirect=...
  curl -sI -H 'Host: lms.alcance.ng' http://localhost:3002/robots.txt  # → "Disallow: /"
  curl -sI -H 'Host: lms.alcance.ng' http://localhost:3002/lms/x       # → 308 to https://lms.alcance.ng/x
  ```
  To get a signed-in response, copy the `accessToken`/`refreshToken` cookies from a local sign-in into `-H 'Cookie: ...'`.
- **Browser on a second host name** (for example `lms.localhost:3002`): `isLmsHost()` only checks that the host starts with `lms.`, so the mapping works. Sign-in does **not** carry over, though. Off `*.alcance.ng` the cookies are host-only (`lib/session-cookies.ts` `cookieDomain`), and the lms host sends you to `NEXT_PUBLIC_HUB_URL` to sign in. Mapping the real `lms.alcance.ng` to 127.0.0.1 in `/etc/hosts` also fails over plain http: those cookies are marked `Secure`, and the live site's HSTS (`includeSubDomains`) forces https in a browser that has already visited it.

---

## 2. Build

```bash
pnpm build        # next build --webpack (also generates public/sw.js and workbox-*.js in production)
pnpm start        # next start -p 3002
```

Gotchas
- **Stale HTML across two builds of the same commit.** `next.config.ts` sets `deploymentId` to `NEXT_DEPLOYMENT_ID`, else to the git short SHA. The prerendered route cache in `.next/server` is keyed by that id. Two builds of the same HEAD with different uncommitted changes get the same id, so the second build can serve the first build's HTML. Commit before building, or `rm -rf .next` (or set `NEXT_DEPLOYMENT_ID`) when you test uncommitted changes with `pnpm build && pnpm start`.
- `deploymentId` is also what makes open tabs from an older build do a full reload instead of requesting chunks that no longer exist. Server-side, `deploy.sh` keeps the previous builds' `/_next/static` files for 14 days for the same reason.
- The service worker files (`public/sw.js`, `public/workbox-*.js`) are generated only when `NODE_ENV=production`. They are gitignored and shipped inside the deploy tarball.
- **`pnpm lint` is broken on main.** `eslint.config.mjs` uses the legacy `plugins: ["jsx-a11y"]` / `extends: [...]` form inside a flat config, so ESLint 9 fails to load it. `scripts/deploy.sh` therefore defaults to `RUN_LINT=0`. To fix it, import `eslint-plugin-jsx-a11y` and spread its `flatConfigs.recommended`.
- There is no `test` script. Deploy runs `pnpm test` only if one exists.
- Type checking happens during `next build`.

---

## 3. Deployment

### 3.1 Alcance server (the production path)

There is one command, run from your machine on `main`:

```bash
pnpm run deploy                      # = bash scripts/deploy.sh
SKIP_GIT_PUSH=1 pnpm run deploy      # when you have already pushed (or must not push)
pnpm run deploy -- --help            # all options
```

Configuration comes from `.env.deploy` (gitignored; copy `.env.deploy.example`): `DEPLOY_HOST` is required, and `DEPLOY_PATH` (`/home/alcance/projects/alcance/grow-web`), `DEPLOY_BRANCH` (`main`), `DEPLOY_SSH_PORT`, `APP_NAME` (`grow-web`) and `APP_PORT` (`3002`) are optional.

What `scripts/deploy.sh` does, in order:
1. **Branch guard.** It refuses unless you are on `main`.
2. **Clean-tree guard.** It refuses if `git status --porcelain --untracked-files=all` shows anything. It never commits for you. `ALLOW_DIRTY=1` overrides this, but the build then matches no commit (and see the stale-HTML gotcha above). `.claude/worktrees/` is listed in `.git/info/exclude`, so agent worktrees don't trip this check.
3. **Secret scan.** `node scripts/scan-secrets.mjs` checks every tracked file and stops on any finding. It prints file, line and rule, never the value. False positives go in `.secret-scan-allowlist` as `<path-glob>[:<line>] <rule|*>  # reason`.
4. `pnpm install --frozen-lockfile`, optional lint (`RUN_LINT=1`), tests (if any), then `pnpm build` **locally**. The server never builds.
5. Packs `.next` (without `.next/cache`) plus `public/sw.js*` and `public/workbox-*.js*` into `/tmp/grow-web-next-<utc>-<sha>.tar.gz`.
6. Unless `SKIP_GIT_PUSH=1`: it refuses if `main` is behind `origin/main`, and pushes if ahead.
7. Uploads `.env.local` as the server's runtime env, unless `SYNC_ENV=0`. `ENV_SOURCE` chooses another file. **Your local `.env.local` replaces the server's**, so keep the production values in it, or deploy with `SYNC_ENV=0`.
8. scp the tarball, then ssh and run the server-side `./deploy.sh`.

What the server-side `deploy.sh` does:
1. Loads nvm and profile paths (non-interactive SSH has a minimal PATH), then checks that `pnpm` and `pm2` are present.
2. `git fetch` and `git checkout -B main origin/main`. The server's source is always `origin/main`, so **push before deploying**. A `SKIP_GIT_PUSH=1` deploy of an unpushed commit runs the new `.next` against old source files.
3. Copies the uploaded env to `.env.local`.
4. `pnpm install --frozen-lockfile`, falling back to `pnpm install`, while the old build is still serving.
5. Unpacks into `.deploy-stage.XXXXXX` next to the live build (it never deletes `.next` under a running server), and copies old `/_next/static` chunks newer than 14 days into the new build.
6. Swaps `.next` in one move, replaces the service worker files, `pm2 delete grow-web` and `pm2 start node_modules/next/dist/bin/next --name grow-web -- start -p 3002` (not through pnpm, so PM2 sees a crash and restarts it), `pm2 save`, then deletes `.next.previous`.

### 3.2 Server pnpm and the minimum release age

The server runs **pnpm 12.4.2 with a minimum release age** of about one day. If the lockfile resolves any package published within that window, the server's `pnpm install --frozen-lockfile` fails, the fallback `pnpm install` fails too, and the deploy stops after the source checkout but before the swap. After **any** dependency or lockfile change, check it in a throwaway folder first:

```bash
tmp=$(mktemp -d)
cp package.json pnpm-lock.yaml pnpm-workspace.yaml "$tmp"/
(cd "$tmp" && npx -y pnpm@12.4.2 install --frozen-lockfile --ignore-scripts \
   --store-dir "$tmp/.store" --config.minimum-release-age=1440)
rm -rf "$tmp"
```

If it fails, wait a day or pin the offending package in `pnpm-workspace.yaml` `overrides` to an older version.

Current `overrides` in `pnpm-workspace.yaml` (security patch and minor bumps inside each major, plus two release-age pins):

| Package | Pinned to |
|---|---|
| `@babel/core@7` | `^7.29.1` |
| `@babel/plugin-transform-modules-systemjs@7` | `^7.29.4` |
| `@isaacs/nonrecursive-glob-match` | `1.1.10` (release-age pin, 2026-12-26; remove when stale) |
| `ajv@6` / `ajv@8` | `^6.14.0` / `^8.18.0` |
| `brace-expansion@1` / `@2` | `^1.1.22` / `^2.1.8` |
| `browserslist@4` | `^4.28.7` |
| `fast-uri@3` | `^3.1.9` |
| `lodash@4` | `^4.17.24` |
| `minimatch@3` / `@5` / `@9` | `^3.1.5` / `^5.1.9` / `^9.0.9` |
| `minimatch@11` | `11.0.22` (release-age pin, 2026-12-26; remove when stale) |
| `nanoid@3` | `^3.3.20` |
| `picomatch@2` | `^2.3.2` |
| `rollup@2` | `^2.80.0` |
| `semver@6` / `@7` | `^6.3.2` / `^7.8.6` |
| `source-map-js@1` | `^1.2.2` |
| `terser@5` | `^5.51.3` |

`allowBuilds` permits install scripts for `@tailwindcss/oxide`, `sharp` and `unrs-resolver` only. `eslint-config-next` is held at 16.0.11 on purpose (commit `92811659`).

### 3.3 Vercel

A Vercel project also has `grow.alcance.ng` and `lms.alcance.ng` attached. There is no `vercel.json`, so it uses the defaults (`next build`). Things to know:
- Set the same variables in the Vercel project. `API_KEY` and `API_BASE_URL` are required, otherwise every page gets the maintenance page or 500s from `/api`.
- `*.vercel.app` preview URLs get `X-Robots-Tag: noindex` from `proxy.ts`. Their cookies are host-only, and the lms mapping only applies to `lms.*` hosts.
- `proxy.ts` caches site status and refresh results in memory per instance. On Vercel that is per function instance, which is fine.
- Which deployment answers for the domains is decided by DNS and Cloudflare. Check where the domains point before assuming a Vercel deploy is live.

### 3.4 Deploy order when contracts change

When a grow-be change alters a request or response that grow-web depends on, and **especially auth and session changes** (token types, refresh, cookie expectations, `/users/me` shape), deploy **grow-be first, then grow-web**. Remember that grow-be migrations are manual and must run before grow-be is deployed (see the grow-be docs). Since 2026-12-27, for example, grow-be refuses access tokens without `typ: "access"`, and `proxy.ts` treats such old tokens as unusable.

### 3.5 nginx and Cloudflare

All Grow hosts (`grow`, `lms` and `grow-api.alcance.ng`) sit behind Cloudflare, which handles TLS to visitors, compression and HTTP/2 and HTTP/3. nginx on the server proxies `grow` and `lms` to `127.0.0.1:3002`. **You run these scripts yourself on the server with sudo.** Each backs up the site files first, runs `nginx -t`, and restores the backups if the test fails.

| Script | When | What it does |
|---|---|---|
| `nginx.sh` / `nginx-lms.sh` (repo root) | First setup of a host only | **Deletes and recreates** `/etc/nginx/sites-available/<domain>` with a bare proxy block, reloads, then runs `certbot --nginx -d <domain> --redirect`. Rerunning it drops the Cloudflare real-IP include, so run `scripts/nginx-real-ip.sh` again afterwards. |
| `scripts/nginx-real-ip.sh` | After any re-creation of a site file, and when Cloudflare's IP ranges change (last checked 2026-12-25) | Writes `/etc/nginx/snippets/cloudflare-real-ip.conf` (`set_real_ip_from` the Cloudflare ranges, plus `real_ip_header CF-Connecting-IP`), includes it after every `server_name`, and sets `X-Forwarded-For` to `$remote_addr`. **Required** so that rate limits in grow-web and grow-be count each visitor, rather than one Cloudflare IP or a forged header. Covers `grow`, `lms` and `grow-api`. Safe to rerun. |
| `scripts/nginx-cache-headers.sh` | Once (already applied), and again if someone re-adds blanket no-cache headers | Removes `add_header Cache-Control "no-cache, no-store, must-revalidate"`, `Pragma` and `Expires` from the grow and lms sites. Next already sends the right `Cache-Control` per response, for example immutable for `/_next/static` and private/no-store for signed-in pages. Safe to rerun. |

```bash
# on the server, after copying the script there
sudo bash nginx-real-ip.sh
sudo bash nginx-cache-headers.sh
```

How grow-web reads the client IP: `lib/backend.ts` `clientIpFrom()` uses `x-real-ip`, else the **right-most** `x-forwarded-for` entry, and forwards it to grow-be as `x-client-ip`.

### 3.6 Other scripts

- `scripts/scan-secrets.mjs` (`pnpm run scan:secrets`, or `--staged`). It has no dependencies and uses high-confidence patterns: private keys, AWS, Paystack/Stripe `sk_`/`rk_`, Flutterwave, GitHub, Slack, Google API keys, SendGrid, JWTs, `x-api-key`/`Bearer` values, long secret-looking assignments, and tracked `.env` files.
- `scripts/git-hooks/pre-commit` runs the scan on staged files. It is not installed automatically: `cp scripts/git-hooks/pre-commit "$(git rev-parse --git-common-dir)/hooks/pre-commit" && chmod +x ...`.
- `scripts/make-maskable-icons.sh` rebuilds `public/images/icons/alcance-in-maskable-{192,512}x*.png` from the 512 icon (60 % logo on white). Run it from the repo root. Needs ImageMagick 7.

---

## 4. Runbooks

### 4.1 Rollback

There is no one-step rollback. The server deletes `.next.previous` right after the restart, and every deploy rebuilds from your machine.
1. On your machine: `git revert <bad commit>` on `main` (preferred, keeps history), commit, then `pnpm run deploy`. The branch guard means only `main` can be deployed, so don't try to deploy an old checkout.
2. Before you do: if the bad deploy came with a grow-be contract change, decide whether grow-be rolls back too (usually the reverse of the deploy order: grow-web first, then grow-be).
3. If the server is half-deployed because install failed (section 3.2): the old `.next` is still serving, so nothing needs undoing on the frontend. Fix the lockfile and deploy again. The server's source tree is then at the new commit while `.next` is old. That is harmless until the next deploy, but avoid restarting PM2 in that state, because `node_modules` may be partial.
4. Emergency: `pm2 logs grow-web`, `pm2 restart grow-web` on the server. If grow-be is the problem, turn on maintenance mode from `/su-area/site`, or note that the site falls back to `/maintenance` automatically when grow-be is unreachable.

### 4.2 Maintenance mode

- Turn it on from `/su-area/site`. `proxy.ts` rereads `GET /api/v1/site/status` at most every 30 s.
- Admins and super admins still get through. `/auth`, `/su-area`, `/admin-area`, `/api/auth`, `/api/builder` and `/api/users/me` stay open so they can sign in and switch it off.
- Everyone else gets a 503 rewrite to `/maintenance` (`Retry-After: 600`). `/api/*` returns 503 JSON.
- Automatic outage mode: if `/site/status` fails **and** `/api/v1/health` fails, every visitor, admins included, sees `/maintenance?reason=unavailable` (`Retry-After: 120`). This is rechecked every 10 s, so the site returns within about 10 s of grow-be recovering.

### 4.3 Cache headers

- Expected: `/_next/static/*` is `public, max-age=31536000, immutable`; signed-in and per-visitor pages are `private, no-cache, no-store`; the catalogue (`/`, `/courses/[id]`, category pages) is `s-maxage=300, stale-while-revalidate`; `sw.js` and `manifest.json` are `public, max-age=0`. Any response where `proxy.ts` set cookies is forced to `no-store`.
- Check from outside with `curl -sI https://grow.alcance.ng/_next/static/...`. If you see `no-cache, no-store, must-revalidate` everywhere, the nginx blanket headers are back: run `scripts/nginx-cache-headers.sh`.
- Make sure Cloudflare has no "cache everything" rule on HTML. Signed-in pages must never be cached at the edge.

### 4.4 Turning the PWA service worker on (currently off on purpose)

Current state: `next.config.ts` builds a service worker with `register: true` and `disable: !isProd`, so `public/sw.js` is generated and shipped. **No visitor ever registers it**, because next-pwa's `register` only injects into the Pages Router entry, which App Router pages never load. Commit `ce54c22b` added `app/components/ServiceWorkerRegister.tsx` to register it. Commit `94eba4fa` reverted that on purpose: the first registration happens for every visitor at once, so it should ship on its own after a signed-in check.

To turn it on:
1. Prepare the rollback first: a **self-unregistering `sw.js`** that, on `activate`, deletes every cache, calls `self.registration.unregister()`, and reloads its clients. You need a way to ship it in place of the generated file:
   - set `disable: true` in `pwaOptions` (so the build doesn't generate `sw.js`), and
   - commit the kill-switch as `public/sw.js`. It is gitignored today, so add `!/public/sw.js` to `.gitignore` in the rollback commit. Otherwise the clean-tree check won't see it, and the server's `deploy.sh` deletes `public/sw.js` and copies whatever the tarball holds.
   Keep that commit ready on a branch. Browsers check `/sw.js` for updates on navigation (it is served `max-age=0`), so the kill-switch spreads quickly.
2. `git revert 94eba4fa`, which restores `ServiceWorkerRegister` and the `?dpl=`-tolerant precache matching from `ce54c22b`. Build, then test locally with `pnpm build && pnpm start`: DevTools → Application → Service Workers; go offline on a public page and on an lms page.
3. Check, signed in, that `/lms`, the dashboards, `/auth`, checkout and `/api` are never served from cache. The runtime rules in `next.config.ts` make them `NetworkOnly`, with the offline page as the fallback.
4. Deploy. Watch for "Application error: a client-side exception" reports. If they appear, ship the kill-switch.

The PWA install and update prompts (`components/PWAInstallGate.tsx`, `lib/pwa-*.ts`, mounted in the member-area `AreaShell`) only matter once a worker is registered.

### 4.5 Common failures

| Symptom | Likely cause | Fix |
|---|---|---|
| Every page shows "Grow is down for maintenance" | grow-be unreachable from grow-web (`[Proxy] grow-be unreachable at …` in `pm2 logs`), or maintenance mode is on | Check `curl https://grow-api.alcance.ng/api/v1/health`; check `/su-area/site`. Locally, start grow-be or fix `API_BASE_URL`. |
| `/api/*` returns 500 "API_KEY missing" | `API_KEY` not set in the running env | Fix `.env.local` (server) or the Vercel env, then restart or redeploy. |
| Signed-in user bounced to `/auth/login?session=expired` | grow-be refused the token (revoked, user suspended or deleted, or a pre-2026-12-27 token without `typ`) | Expected. They sign in again. If it happens to everyone after a deploy, the auth contract changed and grow-be and grow-web are out of step (section 3.4). |
| 403 "Cross-site request refused" | A signed-in write to `/api` from an origin other than grow or lms (including other `*.alcance.ng` sites) | Expected. If it's a legitimate new host, add it in `crossSiteWrite()` in `proxy.ts`. |
| UI action returns 404 `{"error":"Not found"}` from `/api/builder/...` (or purchases, payments, marketing) | The endpoint is not on that proxy's allow list | Add the pattern to `ALLOWED` in the route file. |
| Server deploy fails at "Installing dependencies" | pnpm 12 minimum release age | Section 3.2. |
| `pnpm run deploy` refuses: "uncommitted changes or untracked files" | Dirty tree | Commit, stash or gitignore. Don't use `ALLOW_DIRTY` for production. |
| `pnpm run deploy` refuses: "behind origin" | Someone pushed | `git pull --rebase`, rebuild. |
| Local `pnpm start` shows an old page after rebuilding | Same `deploymentId` (uncommitted changes) | `rm -rf .next`, or commit first. |
| Rate limits hit by many unrelated users at once | nginx real-IP config missing, so all traffic looks like a few Cloudflare IPs | `sudo bash scripts/nginx-real-ip.sh` on the server. |
| "Application error: a client-side exception" right after a deploy | A tab from an older build requesting deleted chunks | Usually self-heals (old chunks are kept 14 days, and `deploymentId` forces a reload). Check that the deploy unpacked through the stage dir. |
| Google sign-in button missing or erroring locally | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` unset, or `http://localhost:3002` not an authorised origin | Set it, add the origin in Google Cloud, restart dev. |
| Catalogue page errors instead of showing an empty list | `lib/catalog.ts` throws `BackendUnavailableError` on purpose | Fix grow-be. ISR keeps serving the last good copy where it has one. |

---

## 5. Older root-level docs (summary)

These files are at the repo root. What still holds:

- **`CREDENTIALS_STORAGE.md`**: mostly **out of date**. It describes the access token in `localStorage` (`grow_auth`) and a 7-day `accessToken` cookie, and lists `/api/users/[id]`, which was deleted. Current behaviour: tokens are only ever in httpOnly cookies (`accessToken` 15 min, `refreshToken` 30 days) plus a non-secret `signedIn=1` cookie, all scoped to `.alcance.ng` on the live hosts. `localStorage.grow_auth` now holds only the user profile for UI state (`app/contexts/AuthContext.tsx`). `proxy.ts` refreshes tokens. See `lib/session-cookies.ts` and ARCHITECTURE.md. The `/api/auth/*` list and the "never trust the client" advice are still right.
- **`GOOGLE_ANALYTICS_SETUP.md`**: the testing walk-through is still useful: consent banner, DevTools network checks for `collect`, GA4 Realtime/DebugView, and the custom events in `app/analytics/eventTracking.ts`. **Its GA ID is stale.** The code default in `app/analytics/Analytics.tsx` is a different GA4 id, and the site also loads GTM. Tracking starts only after consent (`ga_consent` cookie, `ga_consent_change` event). See also `docs/analytics.md`.
- **`ACCESSIBILITY.md`**: still-valid WCAG AA guidance and checklist: semantic HTML, focus management on route change, labelled forms, colour contrast, and axe/Lighthouse checks. The "CI recommendations" depend on `eslint-plugin-jsx-a11y`, which is installed but currently not loading (`pnpm lint` is broken, section 2).
- **`COMMENT.md`**: the code-comment conventions: English, explain why, TSDoc on exports, no commented-out code, TODO format. Still the house style.
- **`PWA_COMPLETE.md`, `PWA_UPDATE_COMPLETE.md`** (root) and `docs/PWA_*.md`: implementation write-ups for the install and update prompts. They describe the service worker as active, which it is not (section 4.4). Treat them as history and use section 4.4.
- **`arch/`**: old middleware and route code (`arch/archmiddleware.ts`, `arch/[slug]/route.ts`). It is outside `app/`, so never routed, and nothing imports it. It is still tracked and type-checked by `tsconfig.json`'s `**/*.ts`. Candidate for deletion.
- **`README.md`**: create-next-app boilerplate (wrong port), plus valid sections on analytics consent and secret scanning.
