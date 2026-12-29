# grow-web architecture

grow-web is the web frontend of **Grow**, Alcance Technologies' online course platform. It is one Next.js 16 app (App Router, React 19, React Compiler, Tailwind CSS 4, built with webpack) that serves two hosts:

| Host | What it is |
|---|---|
| `grow.alcance.ng` ("the hub") | Catalogue, marketing pages, sign-in, checkout, dashboards (member, tutor, admin, super admin) |
| `lms.alcance.ng` ("the LMS") | The learning area. Course content is only ever served here |

All data comes from **grow-be** (NestJS) at `https://grow-api.alcance.ng/api/v1`.

This guide is for engineers joining or maintaining the project. Every statement is taken from the code; file paths are relative to the repo root. Related docs:

- [PAGES.md](./PAGES.md): route-by-route page reference.
- [OPERATIONS.md](./OPERATIONS.md): environment variables, local development, build and deploy.

## Contents

1. [System context](#1-system-context)
2. [Project layout and conventions](#2-project-layout-and-conventions)
3. [Host routing (hub and LMS)](#3-host-routing-hub-and-lms)
4. [Session and authentication](#4-session-and-authentication)
5. [Roles and access control (RBAC)](#5-roles-and-access-control-rbac)
6. [The BFF layer (`app/api/**`)](#6-the-bff-layer-appapi)
7. [Feature areas](#7-feature-areas)
8. [Security](#8-security)
9. [SEO and caching](#9-seo-and-caching)
10. [PWA status](#10-pwa-status)
11. [Analytics](#11-analytics)
12. [Observations and gotchas](#12-observations-and-gotchas)
13. [Where the older docs differ from the code](#13-where-the-older-docs-differ-from-the-code)

---

## 1. System context

```mermaid
flowchart LR
  B[Browser] -->|HTTPS| CF[Cloudflare<br/>DNS, TLS, compression,<br/>Web Analytics beacon]
  CF --> NX[nginx on the server<br/>or Vercel]
  NX --> NEXT[grow-web<br/>Next.js 16<br/>proxy.ts + pages + /api route handlers]
  NEXT -->|"/api/v1/* with X-API-Key,<br/>x-client-ip, Bearer token"| BE[grow-be NestJS<br/>grow-api.alcance.ng]
  B -->|"redirect to authorization URL"| PS[Paystack checkout]
  PS -->|"back to /checkout/status?reference="| B
  PS -.->|webhooks| BE
  B -->|"signed direct upload"| CL[Cloudinary<br/>api.cloudinary.com]
  B -->|"images, video"| CLR[res.cloudinary.com]
  B -->|"gtm.js, GA4 hits"| G[Google Tag Manager /<br/>Analytics 4]
  B -->|"GSI ID token"| GS[Google sign-in]
  B -->|"lesson embeds"| YT[YouTube]
```

- **Cloudflare** sits in front of all three Grow hosts. nginx sees the visitor's real IP through `CF-Connecting-IP` (`scripts/nginx-real-ip.sh`), and `lib/backend.ts` forwards it to grow-be as `x-client-ip` so rate limits work per visitor.
- **nginx or Vercel** runs the Next server. Both hosts point at the same app. Deployment details are in [OPERATIONS.md](./OPERATIONS.md).
- **grow-be** is only called server-side: from `proxy.ts`, from route handlers in `app/api/**`, and from server components. The browser calls same-origin `/api/*` (see [section 6](#6-the-bff-layer-appapi)). The CSP still lists the API origin in `connect-src` (`lib/security-headers.ts`).
- **Paystack**: grow-be creates the transaction and returns an authorization URL. The checkout page sends the browser there, and Paystack sends it back to `/checkout/status`. grow-web has no webhook route. Webhooks are handled by grow-be.
- **Cloudinary**: the browser uploads files directly using a signature from grow-be (`lib/upload.ts`, `app/api/uploads/signature/route.ts`). Course covers are resized through Cloudinary URL transformations (`lib/image.ts`, `lib/seo.ts#ogImageUrl`).
- **Google**: GTM/GA4 (`app/analytics/Analytics.tsx`), Google Identity Services sign-in (`app/components/GoogleSignInButton.tsx`).

## 2. Project layout and conventions

| Path | What lives there |
|---|---|
| `proxy.ts` | Next 16 "proxy" (the old `middleware.ts`). Runs on every request except `_next/static`, `_next/image` and `favicon.ico`. Handles host routing, session renewal, auth gates, maintenance mode and the cross-site write check |
| `next.config.ts` | React Compiler, `deploymentId`, security headers, `/paths` redirects, next-pwa config |
| `app/` | App Router tree: pages, layouts, `app/api/**` route handlers, shared components (`app/components`), contexts (`app/contexts`), analytics (`app/analytics`), consent helper (`app/lib/consent.ts`) |
| `app/lms/` | Learning-site pages. Served on `lms.alcance.ng` with no `/lms` prefix (see [section 3](#3-host-routing-hub-and-lms)) |
| `app/{member,tutor,admin,su}-area/` | Dashboards, one per role. Each has a server `layout.tsx` and a client `AreaShell.tsx` |
| `lib/` | Framework-agnostic helpers and API clients. Server-only: `backend.ts`, `server-session.ts`, `api-auth.ts`, `catalog.ts`. Client-side `*-api.ts` modules call same-origin `/api/*`. Shared: `rbac.ts`, `seo.ts`, `session-cookies.ts`, `security-headers.ts` |
| `public/` | Static files: `manifest.json`, icons (`public/images/icons/*`, including maskable PNGs), `og-home.png`, `course-files/`. `sw.js` and `workbox-*.js` are generated by the production build and git-ignored |
| `types/` | `next-pwa.d.ts` (type shim for next-pwa) |
| `scripts/` | `deploy.sh`, `scan-secrets.mjs`, `git-hooks/`, nginx helpers (`nginx-real-ip.sh`, `nginx-cache-headers.sh`), `make-maskable-icons.sh` |
| `arch/` | Archived files (`archmiddleware.ts`, `[slug]/route.ts`). Not routed, but `tsconfig.json` includes `**/*.ts`, so they are still type-checked |

### Conventions

- **Server components fetch public data. Client components fetch personal data.** Catalogue, course, category, home, sitemap and certificate pages are server components that read grow-be directly through `lib/catalog.ts` (or `apiKeyHeaders()`) and are cached with `revalidate = 300`. Anything per-visitor (ownership, progress, dashboards, checkout, LMS) is a `"use client"` component that calls `/api/*` after render. For example, `lib/owned-courses.ts#useOwnedCourseIds` changes "Buy" to "Continue" on cached pages.
- **Gate on the server first.** Area layouts are `async` server components that call `requireArea()` (`lib/server-session.ts`) before rendering. The client guard `app/components/ProtectedRoute.tsx` only adds to that.
- **No direct grow-be calls from the browser.** Client code uses relative `/api/...` URLs, so the API key and tokens stay on the server.
- **Path alias** `@/` points to the repo root (for example `@/lib/backend`). Some older files use relative imports.
- **Global client providers** (`app/Providers.tsx`): `AuthProvider` → `AppInitializationProvider` → `AppGate`. The root layout (`app/layout.tsx`) also renders `SiteBanner` (a server component, revalidated every 300 s), `InteractionTracker`, `GtmRouteGate` and `CookieConsent`.

## 3. Host routing (hub and LMS)

Everything is in `proxy.ts`. The order of `proxy()` → `route()` is:

1. **LMS robots**: `lms.*/robots.txt` returns `Disallow: /`.
2. **Cross-site write check** ([section 4](#cross-site-write-protection)).
3. **Session** (`currentSession`): skipped for static paths (`isStaticPath`: `/_next`, images, fonts, `/manifest.json`, `/sw.js`, `/offline`, workbox files).
4. **Site state** (`getSiteState`): outage or maintenance ([below](#maintenance-and-outages)).
5. **LMS handling** (`handleLms`).
6. **Protected routes and dashboards** ([section 5](#5-roles-and-access-control-rbac)).
7. **`X-Robots-Tag: noindex, nofollow`** for the LMS host, `*.vercel.app` previews and `NOINDEX_PREFIXES`.

### Telling the hosts apart

- `isLmsHost`: the `Host` header starts with `lms.`.
- `isProductionHub`: the host is not `lms.*` and ends in `alcance.ng`. Local development and previews are never treated as the production hub.
- The LMS origin comes from `NEXT_PUBLIC_LMS_URL` (default `https://lms.alcance.ng`). The hub URL comes from `NEXT_PUBLIC_HUB_URL` (default `https://grow.alcance.ng`). `lib/lms.ts` exports `LMS_URL` (which is `/lms` outside production) and `HUB_URL`, and builds links with `lmsCourseUrl()`.

### LMS rules (`handleLms`)

| Request | Result |
|---|---|
| Hub (production) `/lms/x` | `308` to `https://lms.alcance.ng/x` |
| LMS host `/lms/x` | `308` to `https://<host>/x` (one clean URL per page) |
| LMS host `/courses`, `/dashboard`, `/my-learning`, `/learning`, `/home` | `307` to the LMS home `/` (`LMS_HOME_ALIASES`) |
| LMS host, any non-`/api` path, signed out | Redirect to `HUB_URL/auth/login?redirect=<full LMS URL>` |
| LMS host, any non-`/api` path, signed in | **Rewrite** `/x` → `/lms/x` (`/` → `/lms`) |
| LMS host `/api/*` | Not rewritten. `/api` is shared by both hosts |
| Local `/lms/*` | Served as is, with the same sign-in requirement |

LMS-specific pages:

- `app/lms/layout.tsx` checks for an `accessToken` cookie again and works out link bases (`""` on the LMS host, `/lms` locally).
- `app/lms/[...rest]/page.tsx` calls `notFound()` for unknown paths, so they get the **LMS 404** (`app/lms/not-found.tsx`), which links to the LMS home and the hub catalogue instead of the hub 404.
- `app/member-area/users-courses/[id]/learning/page.tsx` is a legacy redirect to `lmsCourseUrl(id)`.
- `AppInitializationProvider` does not run its client redirects on the LMS host.

Other redirects: `next.config.ts` sends `/paths` and `/paths/*` to `/courses` (permanent).

### Maintenance and outages

`proxy.ts` caches grow-be's `GET /api/v1/site/status` for each server process: 30 s while grow-be is up, 10 s while it is down. Concurrent requests share one check.

- **Outage**: the status call fails **and** `GET /api/v1/health` fails. Every path except `OUTAGE_OPEN` (`/maintenance`, `/robots.txt`, `/manifest.json`, `/sw.js`) gets a 503. Pages are rewritten to `/maintenance?reason=unavailable`; `/api` paths get JSON. `Retry-After: 120`.
- **Maintenance mode** (switched on in Super admin › Site): everyone except `ADMIN`/`SUPERADMIN` (role looked up through `/users/me`) gets a 503 maintenance page with `Retry-After: 600`. `MAINTENANCE_OPEN` keeps `/auth`, `/su-area`, `/admin-area`, `/api/auth`, `/api/builder`, `/api/users/me` and `/api/site-status` reachable, so admins can sign in and switch it off.
- A single failed status call never locks the site. The health check has to fail too.

## 4. Session and authentication

### Cookies (`lib/session-cookies.ts`)

| Cookie | Content | Flags | Lifetime |
|---|---|---|---|
| `accessToken` | grow-be access JWT | `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` | `expires_in` from grow-be, else 15 min |
| `refreshToken` | grow-be refresh JWT | `HttpOnly`, `Secure`, `SameSite=Lax` | 30 days |
| `signedIn` | `1` (a hint, not a secret) | readable by JS | 30 days |

- On `*.alcance.ng` the cookies use `Domain=.alcance.ng`, so one sign-in covers the hub and the LMS. Elsewhere (localhost, previews) they are host-only. `Secure` is left off only for plain-HTTP localhost in development.
- `sessionHeaders()` also clears any old host-only copies, so the browser never sends two `accessToken` cookies. `clearSessionHeaders()` removes every copy.
- Only the server sets or clears these cookies (`proxy.ts` and `app/api/auth/*`). Page scripts never see tokens. `lib/auth-cookie.ts#hasSignedInCookie` reads only the `signedIn` hint.
- `AuthContext` (`app/contexts/AuthContext.tsx`) caches the **profile only** (never a token) in `localStorage["grow_auth"]` and checks it against `GET /api/users/me`.

### Renewal and token injection (`proxy.ts#currentSession`)

For every non-static request:

1. Read `accessToken` with `readJwt()` (decoded, not verified). A token counts as usable only if `typ === "access"` and it has not expired. Tokens issued before 2026-12-27 have no `typ` and are treated as unusable.
2. If it is unusable or has 60 s or less left (`RENEW_BEFORE_SECONDS`), and a `refreshToken` exists, call `POST /api/v1/auth/refresh` with `{ refresh_token }`:
   - new pair: the new cookies are set on the response;
   - `400`/`401` ("invalid"): all session cookies are cleared;
   - network or other error: nothing changes.
   Concurrent refreshes with the same refresh token share one promise (`refreshes` map, kept for 10 s after it finishes, per process).
3. An expired or old access token with no refresh token: cookies are cleared (signed out).
4. The request forwarded to the page or route handler gets its `cookie` header rewritten with the fresh token. For `/api/*` it also gets `Authorization: Bearer <token>`, and **any `Authorization` header the browser sent is dropped**.
5. Responses that set cookies get `Cache-Control: no-store`.

Because of step 4, route handlers that "prefer the client's Authorization header" (for example `app/api/courses/route.ts`, `app/api/enrolments/enrol/route.ts`) actually receive the header the proxy injected.

### Cross-site write protection

`proxy.ts#crossSiteWrite` refuses (`403`) any non-GET/HEAD/OPTIONS request to `/api/*` that **carries session cookies** and comes from another site:

- with an `Origin` header: it must be the request host, the hub, the LMS, `grow.alcance.ng` or `lms.alcance.ng`. `Origin: null` is refused.
- without `Origin`: `Sec-Fetch-Site` must be `same-origin` or `none` (or absent, as with non-browser tools).

This also blocks other `*.alcance.ng` sites, which `SameSite=Lax` treats as same-site. Requests without session cookies (mail-app one-click unsubscribe, tools) are not affected.

### Sign-in flows

All of these go through `app/api/auth/*`. `signInResponse()` moves any `access_token`/`refresh_token` from grow-be's JSON into cookies and removes the token fields from the body the page receives.

| Flow | UI | Route handler → grow-be |
|---|---|---|
| Email + password | `app/components/LoginModal.tsx` (used by `app/auth/login/page.tsx` and modals) | `POST /api/auth/login` → `auth/login` |
| Sign-up | `SignupModal.tsx`, `app/auth/signup/page.tsx` | `POST /api/auth/register` → `auth/register` (sets cookies if grow-be returns tokens) |
| Google | `GoogleSignInButton.tsx` loads GSI (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`) and posts the ID token | `POST /api/auth/google` → `auth/google` |
| Verify email (OTP) | `app/auth/verify-email/VerifyEmailClient.tsx`, `EmailVerificationModal.tsx` | `POST /api/auth/verify-otp` → `auth/verify-otp` (signs in on success) |
| Resend verification | same | `POST /api/auth/resend-verification` |
| Forgot / reset password | `app/auth/forgot-password/page.tsx`, `ForgotPasswordModal.tsx` | `POST /api/auth/forgot-password`, `/resend-reset`, `/reset-password` |
| Sign out | `AuthContext.logout()`, `LogoutModal.tsx` | `POST /api/auth/logout` → `auth/logout` (grow-be revokes the account's tokens), cookies always cleared |

- A login answered with "Email not verified" sends the user to `/auth/verify-email#email=…&otp=…`.
- Email links carry the email and code in the **URL fragment** (`lib/auth-link-params.ts`). The query form is still read for older emails. Both are removed from the address bar straight away.
- **After sign-in** the destination is `getPostAuthRedirect()` (`lib/enrollment-intent.ts`): a safe `?redirect=` first, then the stored enrolment intent, then `/dashboard`, which the proxy redirects to the user's area by role. `keepRedirect()` carries `?redirect=` across sign-up, verification and reset pages.
- `/auth/login` checks `/api/users/me` before redirecting a "signed-in" visitor, so a stale session cannot bounce back and forth. `?session=expired` (set by `proxy.ts#endSession` and `requireArea`) shows "Your session has ended" and drops the cached profile.

### 401 handling

`app/Providers.tsx` wraps `window.fetch`. When a **same-origin `/api/*` call (not `/api/auth/*`)**, made while the `signedIn` hint is present, returns `401`:

- it dispatches `auth:unauthorized`, and `AuthContext` clears the cached profile;
- on protected pages (dashboards, checkout, `/lms`, any LMS-host page) it redirects once to sign-in with `?redirect=` back. From the LMS it goes to the hub's `/auth/login` with the full LMS URL.

Wrong-password 401s from `/api/auth/*` are ignored on purpose.

## 5. Roles and access control (RBAC)

Roles (`lib/rbac.ts#UserRole`): `USER`, `TUTOR`, `ADMIN`, `SUPERADMIN`. Hierarchy levels are 1 to 4 (`getRoleLevel`).

| Area | Allowed roles | `getDefaultRouteForRole` |
|---|---|---|
| `/member-area` | all four | `USER` → `/member-area` |
| `/tutor-area` | `TUTOR`, `ADMIN`, `SUPERADMIN` | `TUTOR` → `/tutor-area` |
| `/admin-area` | `ADMIN`, `SUPERADMIN` | `ADMIN` → `/admin-area` |
| `/su-area` | `SUPERADMIN` | `SUPERADMIN` → `/su-area` |

`hasRouteAccess(role, path)` uses an exact match in `ROUTE_ACCESS_MAP` first, then the longest matching prefix. Paths that match nothing are allowed. An unknown role gets `/`.

### Where checks happen (outer to inner)

1. **`proxy.ts`**: `PROTECTED_ROUTES` (`/dashboard`, the four areas, `/courses/checkout`, `/api/admin`, `/api/tutor`, `/api/builder`, `/api/uploads`):
   - signed out: pages redirect to `/auth/login?redirect=…`, APIs get `401`;
   - `/dashboard`: role looked up through `GET /users/me`, then redirect to the default route. A revoked token (`401`/`404`) ends the session;
   - the four areas: role looked up, a wrong role redirects to the user's own area, a revoked token ends the session. If grow-be cannot answer, the request is passed on and the inner layers decide.
2. **Area layouts** (`app/*-area/layout.tsx`): `requireArea()` checks the user with grow-be (`getSession()`, `no-store`), redirects signed-out users (adding `&session=expired` when a cookie existed) and users with the wrong role, then passes the verified user to `VerifiedSession` for client guards.
3. **Client**: `ProtectedRoute` (inside each `AreaShell`) uses the server-verified role. `AppInitializationProvider` sends signed-out visitors away from `/member-area`.
4. **API**: `lib/api-auth.ts#withAuth` / `withRoles` (used by `/api/admin/stats`, `/api/tutor/courses`, `/api/users-courses/*/submit`, lesson progress). Allowlists in the catch-all proxies ([section 6](#6-the-bff-layer-appapi)).
5. **grow-be** enforces roles and course ownership on every call. It is the real authority. For example, the `/api/builder` handler states "The API enforces roles".

Staff helpers: `lib/staff-area.ts#useCourseEditorBase` mounts the course editor under `/su-area/courses` or `/admin-area/courses`. The su-area course pages re-export the admin-area pages.

## 6. The BFF layer (`app/api/**`)

Route handlers are a thin backend-for-frontend. Each one:

- calls `${API_BASE_URL}/api/v1/...` (default `https://grow-api.alcance.ng`);
- adds headers from `lib/backend.ts#backendHeaders()`: `X-API-Key` (from the server-only `API_KEY`) and `x-client-ip` (taken from `x-real-ip`, else the **right-most** `x-forwarded-for` entry, never the left-most);
- adds `Authorization: Bearer <accessToken>` from the cookie or the proxy-injected header;
- passes through status and body (`cache: "no-store"` unless noted);
- returns `500` if `API_KEY` is missing.

`apiKeyHeaders()` is the variant for statically rendered or revalidated fetches. It does not call `next/headers`, so the page can stay static.

The API key is **never** sent to the browser. No `NEXT_PUBLIC_*` variable carries it.

| Path (methods) | grow-be endpoint | Purpose |
|---|---|---|
| `/api/auth/login` (POST) | `auth/login` | Email sign-in, tokens moved into cookies |
| `/api/auth/register` (POST) | `auth/register` | Sign-up |
| `/api/auth/google` (POST) | `auth/google` | Google ID-token sign-in |
| `/api/auth/verify-otp` (POST) | `auth/verify-otp` | Email verification (signs in) |
| `/api/auth/resend-verification` (POST) | `auth/resend-verification` | Resend the verification code |
| `/api/auth/forgot-password` (POST) | `auth/forgot-password` | Start a password reset |
| `/api/auth/resend-reset` (POST) | `auth/resend-reset` | Resend the reset code |
| `/api/auth/reset-password` (POST) | `auth/reset-password` | Finish the reset |
| `/api/auth/logout` (POST) | `auth/logout` | Revoke tokens and clear cookies |
| `/api/users/me` (GET, PATCH, DELETE) | `users/me` | Current profile, profile update, account deletion |
| `/api/courses` (GET) | `courses?…` | Course list (query passed through) |
| `/api/courses/[id]` (GET) | `courses/:id` | One course (id or slug) |
| `/api/categories` (GET) | `categories` | Categories |
| `/api/course-search` (GET) | `courses?take=100`, `categories`, `courses/search-index` | Combined search catalogue, `revalidate = 300` |
| `/api/search-log` (POST) | `search/log` | Logs catalogue and header searches (`sendBeacon`) |
| `/api/site-status` (GET) | `site/status` | Banner and maintenance state, revalidated every 60 s |
| `/api/enrolments/enrol` (POST) | `enrolments/enrol` | Add a **free** course |
| `/api/enrolments/my-enrolments` (GET) | `enrolments/my-enrolments` | Owned courses |
| `/api/users-courses/[id]` (GET) | `users-courses/:id` | Learner view of a course (modules, lessons, progress) |
| `/api/users-courses/lessons/[id]/progress` (POST, `withAuth`) | `users-courses/lessons/:id/progress` | Save watch position, percent and completion |
| `/api/users-courses/quizzes/[id]/submit` (POST, `withAuth`) | `users-courses/quizzes/:id/submit` | Submit a quiz |
| `/api/users-courses/projects/[id]/submit` (POST, `withAuth`) | `users-courses/projects/:id/submit` | Submit final-project repo links |
| `/api/users-courses/milestones/[id]/submit` (POST, `withAuth`) | `users-courses/milestones/:id/submit` | Submit a milestone |
| `/api/certificates/mine` (GET) | `certificates/mine` | Learner's certificates |
| `/api/purchases/[...path]` | `purchases/*`, allowlist: `GET me`, `POST checkout`, `POST verify`, `GET courses/<uuid>` | Payment history, start checkout, verify a Paystack reference, course offer and price (with `?coupon=`) |
| `/api/payments/[...path]` | `payments/*`, allowlist: `GET rate`, `GET settings`, `PATCH settings` | Exchange rate and admin payment settings |
| `/api/marketing/[...path]` | `marketing/*`, allowlist: `POST subscribe`, `POST confirm`, `GET preferences`, `POST unsubscribe`, `POST resubscribe`, `GET me`, `PUT me`, `GET reminders`, `POST reminders/stop`, `POST reminders/resume` | Newsletter, preferences, course reminders. `POST unsubscribe?t=` and `POST reminders/stop?t=` are the RFC 8058 one-click targets in `List-Unsubscribe` |
| `/api/builder/[...path]` (all methods) | `/api/v1/<path>`, filtered by a regex allowlist of `METHOD path` patterns | Staff and super admin console: `admin/courses`, modules, lessons, quiz, `admin/users`, payments, refunds, audit, reviews, certificates, health, errors, content health, alerts, insights, coupons, site, email campaigns and subscribers, `POST courses`, `PATCH/DELETE courses/:id` |
| `/api/uploads/signature` (POST) | `uploads/signature` | Cloudinary upload signature (admins and tutors) |
| `/api/admin/stats` (GET, `withRoles` ADMIN+) | `admin/overview` | Admin stats (no caller found in `app/` or `lib/`) |
| `/api/tutor/courses` (GET, POST, `withRoles` TUTOR+) | `courses/tutor/:userId`, `courses` | Tutor course list and create (no caller found) |

Requests to paths outside an allowlist get `404` before anything reaches grow-be. Client wrappers: `lib/purchases-api.ts`, `lib/marketing-api.ts`, `lib/course-builder-api.ts`, `lib/admin-api.ts`, `lib/ops-api.ts`, `lib/users-courses-api.ts`, `lib/courses-api.ts`, `lib/lms.ts`, `lib/upload.ts`.

## 7. Feature areas

Page-by-page detail is in [PAGES.md](./PAGES.md). This section covers how the main features fit together.

### Catalogue, search and categories

- `lib/catalog.ts` holds the server-side public catalogue: `getCategories`, `getCourses`, `getCourse`, `getSearchIndex`. They are wrapped in React `cache()` and revalidated every 300 s (`CATALOG_REVALIDATE`). A failed backend call **throws** `BackendUnavailableError`, so Next keeps serving the last good page (or returns a 5xx on a first build) instead of caching an empty "not available" page.
- `/courses` (`app/courses/page.tsx` + `CoursesClient.tsx`), the home page (`app/page.tsx`, `revalidate = 300`) and the category pages `/courses/category/<slug>` (`app/courses/category/[slug]/page.tsx`). Empty categories return 404 to avoid thin content.
- Search (`lib/course-search.ts`) runs **in the browser** over the catalogue plus module and lesson titles from `/api/course-search`. It uses prefix, stem, synonym and one-typo matching, and ranks results by title, then outline, then description. It is used by `HeaderSearch.tsx`, the catalogue and My Courses. Searches are logged to `/api/search-log`.

### Course page, checkout and payment status

- `app/courses/[id]/page.tsx` is server-rendered and cached (`revalidate = 300`, `generateStaticParams` returns `[]`, so pages are built on first visit). It sets metadata and Course/Organization JSON-LD and lists related courses. A request by id is `permanentRedirect`ed to the slug URL (`coursePath`). Ownership is filled in on the client (`CourseDetailClient.tsx`).
- "Buy" is `BuyCourseLink.tsx`, a real link to `/courses/checkout?courseId=…`. Signed-out visitors get the sign-up modal, and the intent is stored first.
- `app/courses/checkout/page.tsx` (client, behind the proxy auth gate) loads the course and `getCourseOffer` (price in USD and today's naira amount, plus optional coupon via `?code=`):
  - already owned: goes to the LMS;
  - free: `enrolInFreeCourse` (`/api/enrolments/enrol`);
  - paid: `startCourseCheckout(courseId, callbackUrl=/checkout/status, gaIds, coupon)` returns an authorization URL, and the browser goes to Paystack.
- `app/checkout/status/page.tsx` reads `?reference=` (or `trxref`), waits for the session, calls `verifyPayment` (`POST /api/purchases/verify`), and on success links to the course on the LMS. The URL is never trusted on its own.
- Purchases are one-time. Nothing renews (`lib/purchases-api.ts`).

### Enrolment intent

`lib/enrollment-intent.ts` stores `/courses/checkout?courseId=…` in `sessionStorage` when a signed-out visitor clicks Buy. `getPostAuthRedirect()` uses it after login, sign-up, Google sign-in or verification, and the checkout page clears it. A `?redirect=` parameter takes priority. Both are passed through `safeRedirect()`.

### Member dashboard, progress and certificates

- `/member-area` uses `fetchCourses` (`lib/courses-api.ts`) and enrolments. `users-courses` (My Courses), `progress`, `billing` (`getMyPayments`), `certificates` (`/api/certificates/mine`), `profile`, `settings` (email preferences, privacy and analytics consent).
- Public certificate pages `/certificates/[serial]` are server-rendered from `certificates/verify/:serial` (`apiKeyHeaders`). Signatories are in `lib/certificate-signatories.ts`.
- `lib/share-progress.ts` builds X and LinkedIn share posts for finished modules and courses.

### LMS lesson player

- `/lms` (`app/lms/page.tsx`) is the learner's courses (`fetchMyCourses`).
- `/lms/courses/[id]` (`app/lms/courses/[id]/page.tsx`) loads `fetchLearnerCourse` (`/api/users-courses/:id`). grow-be returns content only to owners and staff; otherwise the page shows `NotOwned`.
- Lessons are ordered by module and lesson `order` (`orderedLessons`). Content types are `TEXT`, `HTML`, `VIDEO`, `AUDIO`, `DOCUMENT`:
  - YouTube goes through `app/lms/components/YouTubePlayer.tsx`;
  - other video uses a native `<video>`;
  - HTML is sanitized with DOMPurify in an effect (`HtmlBlock`).
- Progress is saved with `saveLessonProgress` (`keepalive: true`). A lesson counts as complete at 90 % watched (`COMPLETE_AT`). Quizzes (`QuizPanel`) and the final project (`ProjectPanel`) submit through `/api/users-courses/*`. `ModuleCelebration` and `MobileLessonBar` are UI helpers.
- Learning analytics: `setLearningContext` / `trackLearning` (`app/analytics/eventTracking.ts`).

### Tutor and admin course editing (course builder)

- Admin course manager and editor: `app/admin-area/courses/page.tsx` and `app/admin-area/courses/[id]/page.tsx` (+ `LessonEditor.tsx`), using `lib/course-builder-api.ts#builderApi()` over `/api/builder`. The editor covers course, modules, lessons, contents, quiz, ordering and YouTube lookup. Uploads go through `lib/upload.ts` (public or protected Cloudinary assets).
- The super admin reuses the same pages under `/su-area/courses`.
- Tutors (`/tutor-area/courses`) get a read-only stats view (`app/components/staff/CourseStatsPage.tsx`, `canEdit={false}`): "Ask an admin to change course content".
- Shared staff components: `app/components/staff/StaffOverview.tsx`, `StaffSettings.tsx`. Admin payment settings: `app/admin-area/settings/PaymentSettings.tsx` (`/api/payments/settings`).

### Super admin console (`/su-area`)

Navigation is in `app/su-area/AreaShell.tsx`. All calls go through `/api/builder/admin/*` (`lib/ops-api.ts`, `lib/admin-api.ts`, `lib/marketing-api.ts`).

| Page | What it does |
|---|---|
| `users`, `users/[id]` | Support view; resend verification, verify email, password reset, sign out, unlock, suspend, grant or revoke a course, delete |
| `reviews` | Grade project and milestone submissions |
| `certificates` | Issue, revoke, reinstate |
| `payments` | Payments list and summary, recheck, refund |
| `coupons` | Create, edit, list redemptions |
| `emails`, `emails/[id]` | Subscribers, campaigns (preview, test, send, cancel), inactive learners, automatic course reminders |
| `site` | Site banner and maintenance mode (read by `SiteBanner` and `proxy.ts`) |
| `courses`, `content` | Course editor; content-health checks |
| `analytics`, `insights` | Funnel, learning and search insights |
| `health`, `audit` | Health checks, error log, alert settings; audit log |

### Marketing: subscribe, unsubscribe, reminders

- `NewsletterSignup.tsx` → `POST /api/marketing/subscribe`.
- `/subscribe/confirm` (`ConfirmClient.tsx`) → `POST confirm`.
- `/unsubscribe` (`UnsubscribeClient.tsx`) → `GET preferences?t=`, `POST unsubscribe` / `resubscribe`.
- `/reminders` (`RemindersClient.tsx`) → `GET reminders?t=`, `POST reminders/stop|resume`. Course reminders are service email with their own opt-out, separate from newsletter consent.
- Signed-in preferences: `EmailPreferences.tsx` → `GET/PUT /api/marketing/me`.
- All of these pages get `noindex` from the proxy.

## 8. Security

- **Headers** (`lib/security-headers.ts`, applied to `/:path*` in `next.config.ts#headers`, so they also cover static files the proxy skips):
  - HSTS (1 year, `includeSubDomains`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy` turns off camera, microphone, geolocation, payment, USB and browsing-topics;
  - `X-Frame-Options: DENY`; `poweredByHeader: false`.
- **CSP**:
  - `default-src 'self'`;
  - `script-src` allows `'unsafe-inline'` (needed for Next's inline hydration scripts; nonces would make every page dynamic and end the 5-minute caching), GTM, GSI, YouTube and the Cloudflare beacon;
  - `img-src` and `media-src` allow any `https:` (admins paste media into lessons);
  - `connect-src` allows the API, Cloudinary, GSI, Cloudflare Insights and Google Analytics hosts;
  - `frame-src` allows YouTube (including nocookie), GSI and GTM;
  - `form-action` allows `'self'`, `pay.alcance.ng`, `checkout.paystack.com` and `accounts.google.com`;
  - `frame-ancestors 'none'`, `object-src 'none'`.
- **Redirect allowlist** (`lib/auth-redirect.ts#safeRedirect`): only same-site paths, or `https://grow.alcance.ng` / `https://lms.alcance.ng` URLs. It rejects `//host`, backslashes, control characters (checked through up to three percent-decoding layers), leading or trailing spaces, credentials in URLs and values over 2048 characters.
- **HTML sanitizing** (`lib/sanitize-html.ts`): DOMPurify in the browser only (returns `""` on the server). It forbids `script`, `style`, `iframe`, `object`, `embed`, `link`, `meta`, `base` and `form`, and makes links open with `target=_blank rel="noopener noreferrer"`.
- **Auth codes in the URL fragment** (`lib/auth-link-params.ts`), removed from the address bar after reading.
- **No GTM on `/auth/*`** (`NO_ANALYTICS_PATH` in `app/analytics/Analytics.tsx`). GTM starts after a client-side navigation away from `/auth` (`GtmRouteGate.tsx`).
- **Tokens only in httpOnly cookies**; the browser's `Authorization` header is replaced on `/api`; cross-site writes are refused ([section 4](#4-session-and-authentication)).
- **Client IP**: `x-client-ip` comes from `x-real-ip` or the right-most `x-forwarded-for` entry (`lib/backend.ts#clientIpFrom`).
- **Allowlisted catch-all proxies** (`/api/builder`, `/api/purchases`, `/api/payments`, `/api/marketing`).
- **Secrets**: `scripts/scan-secrets.mjs` (`pnpm scan:secrets`) and `scripts/git-hooks/`. Generated PWA files and `.env*` are kept out of git (`.gitignore`).

## 9. SEO and caching

### SEO

- `lib/seo.ts`:
  - `SITE_URL` (`NEXT_PUBLIC_SITE_URL`, default hub), `SITE_NAME`, `OG_DEFAULTS` (pages spread these in, because Next replaces `openGraph` rather than merging it), `DEFAULT_OG_IMAGE` (`/og-home.png`);
  - `coursePath` (slug, else id), `categoryPath` (`/courses/category/<slug>`), `ogImageUrl` (1200×630 Cloudinary JPEG for link previews), `metaDescription`;
  - `organizationJsonLd`, `courseJsonLd` (Offer with USD price, CourseInstance with `courseMode: Online`, workload estimate), and `jsonLdString` (escapes `<`).
- Root metadata (`app/layout.tsx`): title template `%s | Grow with AlcanceNG`, `metadataBase`, Twitter card, and the Google Search Console `verification.google` tag when `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is set.
- `app/sitemap.ts` (`revalidate = 3600`): home, `/courses`, non-empty categories, all courses with `lastModified`, privacy and terms. It throws on backend failure, so the last good sitemap is kept.
- `app/robots.ts`: disallows `/api/`, the dashboards, checkout, `/lms` and `/unauthorized`. The LMS host gets `Disallow: /` from the proxy.
- `X-Robots-Tag: noindex, nofollow` (proxy) on the LMS host, `*.vercel.app`, and `NOINDEX_PREFIXES` (auth, dashboards, checkout, lms, marketing token pages, certificates, maintenance, offline). `app/lms/layout.tsx` also sets `robots: { index: false }`.

### Caching

- **Next.js controls `Cache-Control`.** nginx's old blanket `no-store` headers were removed (`scripts/nginx-cache-headers.sh`). The resulting headers are:
  - `/_next/static`: immutable for a year;
  - ISR pages: `s-maxage=300, stale-while-revalidate`;
  - per-visitor pages: `private, no-store`;
  - responses that set session cookies: `no-store` (proxy).
- ISR: home, `/courses/[id]`, `/courses/category/[slug]`, `/api/course-search` are 300 s; `SiteBanner` is 300 s; `/api/site-status` is 60 s; sitemap is 3600 s.
- `deploymentId` (from `NEXT_DEPLOYMENT_ID`, else `git rev-parse --short HEAD`) makes a tab from an older build do a full reload instead of requesting deleted chunks.

## 10. PWA status

- `next-pwa` 5.6 is configured in `next.config.ts` (`register: true`, `skipWaiting`, `clientsClaim`, `disable` outside production, `runtimeCaching` rules that never cache `/api`, RSC payloads or private pages, offline fallback `/offline` precached through `manifestTransforms`). The production build writes `public/sw.js` and `public/workbox-*.js` (git-ignored).
- **The service worker is not active in production on purpose.** next-pwa's register script is injected into the Pages Router entry, which App Router pages never load, so nothing calls `navigator.serviceWorker.register`. A change to register it on App Router pages (commit `ce54c22b`) was reverted (`94eba4fa`, "Leave the service worker off for now"). `sw.js` is served if requested, and the proxy and `OUTAGE_OPEN` treat it as static.
- Still present and harmless while the worker is off: `lib/pwa-update-hook.ts`, `lib/pwa-install-hook.ts`, `lib/pwa-detection.ts`, `lib/pwa-persistence.ts`, `lib/pwa-version.ts`, and `PWAInstallGate` / `PWAUpdateNotification` / `IOSInstallPrompt` rendered by `app/member-area/AreaShell.tsx`.
- `public/manifest.json`: name "Grow", `start_url: /member-area`, `display: standalone`, theme `#D84315`, `any` and `maskable` PNG icons (`public/images/icons/alcance-in-maskable-*.png`, made by `scripts/make-maskable-icons.sh`), shortcuts to My Courses and Dashboard.
- Offline page: `app/offline/page.tsx` + `RetryButton.tsx` (used only by the service worker's fallback).

## 11. Analytics

- **GTM + GA4 with Consent Mode v2** (`app/analytics/Analytics.tsx`). The bootstrap script in `<head>` defines `window.__growStartGtm`:
  - `analytics_storage` defaults to `denied` unless the `ga_consent=granted` cookie exists;
  - all ad storage is always `denied`;
  - a `ga_consent_change` event updates consent.
  Container and measurement IDs come from `NEXT_PUBLIC_GTM_ID` and `NEXT_PUBLIC_GA_ID`, with defaults in code.
- Consent UI: `app/components/CookieConsent.tsx`, `app/lib/consent.ts` (1-year cookie), and Privacy & Analytics settings in the member and admin areas.
- Events (`app/analytics/eventTracking.ts`):
  - GA4 e-commerce: `view_item_list`, `select_item`, `view_item`, `begin_checkout`, `add_payment_info`, `purchase`, plus free-enrol;
  - `search`, learning events (`course_start`, `lesson_start`, `lesson_complete`, `module_complete`, `course_complete`, `quiz_submit`, `project_submit`), video;
  - `setAnalyticsUser` (id and role, set from `AuthContext`).
- `InteractionTracker.tsx` sends click events only for elements marked `data-ga-event` / `data-ga-label`. GA4 enhanced measurement covers the rest.
- `gaIds()` passes the GA client and session ids to `POST /api/purchases/checkout`, so grow-be can report the purchase to the same visitor.
- Cloudflare Web Analytics: a beacon injected by Cloudflare (allowed in the CSP), with no code in this repo.

## 12. Observations and gotchas

- **`pnpm lint` is broken on main.** `eslint.config.mjs` uses `plugins: ["jsx-a11y"]` and `extends: ["plugin:jsx-a11y/recommended"]` (legacy eslintrc syntax) inside a flat config, and the script still passes `--ext`.
- **Dev and build use webpack** (`next dev --webpack`, `next build --webpack`) on port 3002. next-pwa needs webpack.
- **Per-process state in `proxy.ts`**: the refresh de-duplication map and the site-state cache live in memory for each server process or instance, so separate instances may refresh or check independently.
- **Maintenance mode costs one `users/me` lookup** per non-exempt request from a signed-in user while it is on.
- **Signed-in visitors on `/` are redirected** to their dashboard (or `?redirect=`) by `AppInitializationProvider` after a `/api/users/me` check. This does not happen on the LMS host.
- **`proxy.ts` does not cover `/api/purchases`, `/api/users-courses` or `/api/enrolments`** in `PROTECTED_ROUTES`. Those rely on the route handler (`withAuth` where used) and grow-be.
- **Route handlers with no caller found**: `/api/admin/stats`, `/api/tutor/courses`, `/api/site-status` (the last is listed in `MAINTENANCE_OPEN`), and `submitMilestone` in `lib/users-courses-api.ts`.
- **`getSignupUrlWithIntent` / `getLoginUrlWithIntent`** (`lib/enrollment-intent.ts`) build `?next=` URLs, but `getPostAuthRedirect` reads only `?redirect=`. Only `app/auth/signup/page.tsx` reads `next`. Neither helper is called anywhere.
- **`ROUTE_ACCESS_MAP`** lists only some sub-paths (for example, no `/member-area/billing`). The rest are covered by prefix matching, so behaviour is correct, but the map is not a page list.
- **Both hosts share `/api/*`**, so an `/api` call from the LMS host goes to the same handlers. Cookies scoped to `.alcance.ng` make the session work on both.
- **`arch/`** holds an old middleware and route. It is type-checked (tsconfig includes `**/*.ts`) but never routed.
- **Old tokens**: access tokens without `typ: "access"` (issued before 2026-12-27) are treated as expired and renewed or signed out.
- **Root-level markdown files** (`PWA_COMPLETE.md`, `PWA_UPDATE_COMPLETE.md`, `CREDENTIALS_STORAGE.md`, `GOOGLE_ANALYTICS_SETUP.md`, and others) predate the current design. Treat them like the docs in [section 13](#13-where-the-older-docs-differ-from-the-code).

## 13. Where the older docs differ from the code

| Doc | Claim | Code today |
|---|---|---|
| `docs/RBAC.md`, `RBAC_IMPLEMENTATION.md`, `RBAC_QUICK_REFERENCE.md` | Protection is `middleware.ts` + `ProtectedRoute` layout wrappers + `withAuth`/`withRoles` | `middleware.ts` no longer exists. `proxy.ts` (Next 16) does the edge checks, including the role lookup; layouts are server components using `requireArea()`; `ProtectedRoute` is used inside each `AreaShell`; most APIs are protected by grow-be and allowlists, not `withRoles` |
| `docs/GLOBAL_401_HANDLING.md`, `401_HANDLING_QUICK_REF.md` | On 401 the client clears the `accessToken` cookie with `document.cookie` | The cookie is httpOnly and cleared only by the server (proxy or `/api/auth/logout`). The client clears `localStorage["grow_auth"]` (profile only). 401s from `/api/auth/*` are ignored, and the watcher runs only when the `signedIn` hint is present |
| `docs/SECURITY.md` | `accessToken` is a 7-day httpOnly cookie set with `response.cookies.set` | 15-minute access token + 30-day refresh token + `signedIn` hint, set by `lib/session-cookies.ts` on `.alcance.ng`, renewed by `proxy.ts`. No CSP or origin check is described there; both exist now |
| `docs/ENROLLMENT_INTENT_IMPLEMENTATION.md` | Deep links like `/auth/signup?next=/courses/checkout?...` | The supported parameter is `?redirect=` (checked by `safeRedirect`), plus the `sessionStorage` intent. `?next=` is read only by the sign-up page |
| `docs/PWA_IMPLEMENTATION.md`, `PWA_QUICK_START.md`, `PWA_UPDATE_*.md` | Production-ready PWA; the service worker registers in production | The service worker is built but never registered on App Router pages; the registration commit was reverted |
| `docs/analytics.md` | GA set up through `NEXT_PUBLIC_GA_ID` with a different example ID; tracks every click | GTM container + GA4 with Consent Mode v2, defaults in `Analytics.tsx`; only `data-ga-event` clicks are tracked |
| `docs/PLATFORM-HARDENING-PLAN.md` | "Nothing has been changed yet"; Phase 4 (headers, httpOnly session, refresh cookie, origin check, fragment codes, no analytics on `/auth`, DOMPurify, redirect fix, offline cache exclusions) listed as to-do | All of those grow-web items are in the code (see sections 4, 8 and 10). The grow-be items and the dependency updates were not checked here |
