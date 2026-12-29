# grow-web documentation

Documentation for the Grow frontend (Next.js). Written for engineers joining or maintaining the
project. Last full review: 2026-12-29, against `main` at Phase 4 of the platform-hardening work.

## Current guides — read these

| Doc | Read it when you need to… |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Understand how the app fits together: hub vs LMS host routing in `proxy.ts`, httpOnly session cookies and token refresh, roles and dashboard areas, the `/api/**` BFF route handlers, security headers/CSP, SEO, PWA status, analytics |
| [PAGES.md](PAGES.md) | Find which file renders a URL, who may open it, and which backend endpoints it calls |
| [OPERATIONS.md](OPERATIONS.md) | Set up `.env.local`, run locally (including the LMS host), build, deploy, roll back, run the nginx scripts |
| [PLATFORM-HARDENING-PLAN.md](PLATFORM-HARDENING-PLAN.md) | See the 5-phase hardening plan (SEO, mobile, security, UX). Its status lines are out of date: phases 1–5 are deployed as of 2026-12-29 |

Backend: see `grow-be/docs/` (architecture, API reference, data model, operations).

## Older docs — historical, partly outdated

These were written for earlier versions of the app. Where they disagree with the guides above,
**the guides above (and the code) win**. [ARCHITECTURE.md §13](ARCHITECTURE.md#13-where-the-older-docs-differ-from-the-code)
lists the specific differences.

| Doc | Status |
|---|---|
| `RBAC.md`, `RBAC_IMPLEMENTATION.md`, `RBAC_QUICK_REFERENCE.md`, `RBAC_ENHANCEMENTS_V1.1.md`, `RBAC_TESTING.md` | Describe `middleware.ts` and layout `ProtectedRoute` wrappers; the edge checks are now in `proxy.ts` and layouts use `requireArea()` |
| `GLOBAL_401_HANDLING.md`, `401_HANDLING_QUICK_REF.md` | Describe clearing `accessToken` from JS; that cookie is now httpOnly and only the server clears it |
| `SECURITY.md` | Describes a 7-day access token; now 15-minute access + 30-day refresh tokens, CSP and a cross-site write check |
| `ENROLLMENT_INTENT_IMPLEMENTATION.md` | Documents `?next=`; sign-in reads `?redirect=` plus the intent in `sessionStorage` |
| `PWA_IMPLEMENTATION.md`, `PWA_QUICK_START.md`, `PWA_UPDATE_SYSTEM.md`, `PWA_UPDATE_QUICK_REF.md` (and the root `PWA_*.md`) | Say the service worker registers in production; it is built but deliberately **not** registered |
| `analytics.md` (and root `GOOGLE_ANALYTICS_SETUP.md`) | Different GA id and "every click tracked"; the code uses GTM + GA4 with Consent Mode v2 and tracks only `data-ga-event` elements |
| root `CREDENTIALS_STORAGE.md` | Describes tokens in localStorage and a 7-day cookie; superseded by ARCHITECTURE.md §4 |
| `javascript-snippets.md`, `typescript-snippets.md` | General snippets, not project-specific |
