# grow-web: route reference

Every page, layout and route handler under `app/`, grouped by area. For how the
pieces fit together (proxy, session cookies, catalogue caching, RBAC) see
[ARCHITECTURE.md](./ARCHITECTURE.md). For running and deploying see
[OPERATIONS.md](./OPERATIONS.md).

## Conventions used below

- **Host.** One Next.js app serves two hosts:
  - **hub** = `grow.alcance.ng` (catalogue, checkout, dashboards, auth).
  - **lms** = `lms.alcance.ng` (learning). Its pages live under `app/lms/`, and
    `proxy.ts` rewrites `lms.alcance.ng/x` to `/lms/x`. On the live hub, `/lms/x`
    308-redirects to `lms.alcance.ng/x`. On localhost and previews `/lms/x` is
    served directly. `/api/*` is shared by both hosts.
- **Access.** `public`, `signed-in`, or a role: `USER`, `TUTOR`, `ADMIN`,
  `SUPERADMIN`. Roles are enforced three times: `proxy.ts` (asks grow-be
  `GET /api/v1/users/me` for the role before rendering), the area `layout.tsx`
  (`requireArea()` in `lib/server-session.ts`), and grow-be on every API call.
  The route-to-role map is `ROUTE_ACCESS_MAP` in `lib/rbac.ts`. A path is
  matched by its longest prefix in that map.
- **Kind.** `server` = React Server Component, `client` = `"use client"`.
  Most dashboard pages are client components that load data in the browser
  through this app's `/api/*` route handlers. Those handlers add the API key and
  the user's token (from the httpOnly `accessToken` cookie) and forward to
  grow-be at `API_BASE_URL/api/v1/...`.
- **Backend.** Paths given as `/api/v1/...` are grow-be. Paths given as
  `/api/...` are this app's route handlers (listed in the last section).
  `builder:` means a call through the `/api/builder/*` allow-list proxy, for
  example `builder: GET admin/overview` is `/api/builder/admin/overview` and
  then `GET /api/v1/admin/overview`.

---

## 1. Root files

| File | Kind | What it does |
|---|---|---|
| `app/layout.tsx` | server | Root HTML shell: fonts, default metadata and JSON-LD (`lib/seo.ts`), `Providers` (auth and app-init contexts), Google Tag Manager/GA with consent (`app/analytics/Analytics.tsx`, `GtmRouteGate`, `InteractionTracker`), `CookieConsent`, `SkipLink`, and `SiteBanner`. `SiteBanner` is a server component that reads `GET /api/v1/site/status`, revalidated every 300 s. It sets `google-site-verification` only when `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is set. |
| `app/error.tsx` | client | Error boundary for a segment: branded "something went wrong" page with retry. |
| `app/global-error.tsx` | client | Error boundary for the root layout itself. It renders its own `<html>`. |
| `app/not-found.tsx` | server | Hub 404 with Header/Footer and a support `mailto:` (`NEXT_PUBLIC_SUPPORT_EMAIL`). |
| `app/sitemap.ts` | server | `/sitemap.xml`: home, `/courses`, every course and category page, privacy and terms, built from `getCourses()` and `getCategories()` (`lib/catalog.ts`). `revalidate = 3600`. |
| `app/robots.ts` | server | `/robots.txt` for the hub. It disallows `/api/`, the dashboards, `/courses/checkout`, `/checkout/`, `/lms` and `/unauthorized`. On the lms host, `proxy.ts` answers `/robots.txt` itself with `Disallow: /`. |
| `public/manifest.json` | static | PWA manifest. There is no `app/manifest.ts`. `start_url` is `/member-area`. The maskable icons are built by `scripts/make-maskable-icons.sh`. |
| `proxy.ts` | (Next 16 proxy, formerly middleware) | It runs before every route except `_next/static`, `_next/image` and `favicon.ico`, and does six things: renews the session from the refresh token; refuses cross-site writes to `/api`; handles maintenance mode and outages; applies the lms host mapping; guards protected routes; and sets `X-Robots-Tag: noindex` on private paths, the lms host and `*.vercel.app`. See ARCHITECTURE.md. |

Redirects in `next.config.ts`: `/paths` and `/paths/*` go permanently to `/courses`, because learning paths were retired.

---

## 2. Public marketing and catalogue (hub)

| URL | File | Access | Kind | What it shows / does | Data |
|---|---|---|---|---|---|
| `/` | `app/page.tsx` | public | server (ISR, `revalidate = 300`) | Home page. Renders `components/HomeContent` with a featured row of courses and the categories. | `getCourses()`, `getCategories()` → `GET /api/v1/courses?skip=0&take=100`, `GET /api/v1/categories` |
| `/courses` | `app/courses/page.tsx` | public | server (`force-dynamic`), plus `CoursesClient` (client) | Catalogue with search (`?q=`) and category filter (`?category=`). The shell and skeleton stream first. A backend failure throws, so an empty catalogue is never served. Owned courses get a "Continue" label in the browser. | `getCourses()`, `getCategories()`, `getSearchIndex()` (`GET /api/v1/courses/search-index`), all cached 300 s in `lib/catalog.ts`. Client side: `useOwnedCourseIds()` → `/api/enrolments/my-enrolments`, and `logSearch()` → `/api/search-log` |
| `/courses/[id]` | `app/courses/[id]/page.tsx`, `CourseDetailClient.tsx`, `loading.tsx` | public | server (ISR 300 s, `generateStaticParams` returns `[]`, so each page is built on first visit) | Course detail: syllabus, price, CTA, up to 3 related courses from the same category, plus course JSON-LD. `[id]` accepts an id or a slug. Unknown course → `notFound()`. | `getCourse(id)` → `GET /api/v1/courses/:idOrSlug`, `getCourses()`. Client side: `useOwnedCourseIds()` |
| `/courses/category/[slug]` | `app/courses/category/[slug]/page.tsx` | public | server (ISR 300 s, built on first visit) | Courses in one category, with cover, summary, size and price. Unknown slug → 404. | `getCategories()`, `getCourses()`, price helpers from `lib/purchases-api.ts` |
| `/privacy` | `app/privacy/page.tsx` | public | server (static) | Privacy policy through `components/LegalDocument`. | none |
| `/terms` | `app/terms/page.tsx` | public | server (static) | Terms of service through `LegalDocument`. | none |
| `/certificates/[serial]` | `app/certificates/[serial]/page.tsx`, `CertificateArt.tsx`, `PrintButton.tsx` | public (noindex) | server | Public certificate verification and a printable certificate. Signatories come from `lib/certificate-signatories.ts`. Unknown or revoked serial → 404. | `GET /api/v1/certificates/verify/:serial` (with `backendHeaders`) |
| `/subscribe/confirm?t=` | `app/subscribe/confirm/page.tsx`, `ConfirmClient.tsx` | public (token) | server shell, client body | Double opt-in confirmation for the marketing newsletter. It also offers to undo. | `confirmSubscription`, `unsubscribe` (`lib/marketing-api.ts`) → `/api/marketing/confirm`, `/api/marketing/unsubscribe` |
| `/unsubscribe?t=` | `app/unsubscribe/page.tsx`, `UnsubscribeClient.tsx` | public (token) | server shell, client body | Marketing email preferences: unsubscribe with an optional reason, or resubscribe. | `emailPreferences`, `unsubscribe`, `resubscribe` → `/api/marketing/{preferences,unsubscribe,resubscribe}` |
| `/reminders?t=` | `app/reminders/page.tsx`, `RemindersClient.tsx` | public (token) | server shell, client body | Course-reminder emails (a service email with its own opt-out, separate from marketing): stop or resume. | `reminderStatus`, `setReminders` → `/api/marketing/reminders`, `/api/marketing/reminders/{stop,resume}` |

Notes
- Catalogue data is fetched on the server with `apiKeyHeaders()`, so there is no
  visitor IP and the page can stay static. It goes to `NEXT_PUBLIC_API_BASE_URL`
  if that is set, otherwise to `API_BASE_URL`. `CATALOG_REVALIDATE = 300`.
- The header search (`components/HeaderSearch.tsx`, on every hub page) loads
  `/api/course-search` once and searches in the browser (`lib/course-search.ts`).

---

## 3. Auth (hub)

All pages use `app/auth/layout.tsx` (server: centred card with `BrandLogo`). All are `noindex` and stay reachable during maintenance.

| URL | File | Kind | What it does | Data |
|---|---|---|---|---|
| `/auth/login` | `app/auth/login/page.tsx` | client | Standalone `LoginModal`: Google first, email form behind "Continue with email". `?session=expired` shows a notice. After sign-in it checks `/api/users/me`, then goes to `getPostAuthRedirect()`. That is the `?redirect=` target, which is followed only to this site, grow or lms (`lib/auth-redirect.ts`), or the saved enrolment intent (`lib/enrollment-intent.ts`), or `/dashboard`. | `/api/auth/login`, `/api/auth/google` (`GoogleSignInButton`, needs `NEXT_PUBLIC_GOOGLE_CLIENT_ID`), `/api/users/me` |
| `/auth/signup` | `app/auth/signup/page.tsx` | client | `SignupModal` (Google or email). Email sign-up continues to the email-verification step. Keeps `?redirect=`/`?next=`. | `/api/auth/register`, `/api/auth/google` |
| `/auth/verify-email` | `app/auth/verify-email/page.tsx`, `VerifyEmailClient.tsx` | server shell, client body | Enter the 6-digit code from the email. Email and code may arrive in the link fragment (`#email=…&otp=…`, or the older query form) and are wiped from the address bar once read (`lib/auth-link-params.ts`). | `/api/auth/verify-otp`, `/api/auth/resend-verification` (`EmailVerificationModal`) |
| `/auth/forgot-password` | `app/auth/forgot-password/page.tsx` | client | Request a reset code, then enter the code and a new password (`ForgotPasswordModal`). The settings pages link here to "Change password". | `/api/auth/forgot-password`, `/api/auth/resend-reset`, `/api/auth/reset-password` |
| `/dashboard` | `app/dashboard/page.tsx` | server | No UI. `proxy.ts` normally redirects to the role's area first: `USER` → `/member-area`, `TUTOR` → `/tutor-area`, `ADMIN` → `/admin-area`, `SUPERADMIN` → `/su-area`. The page does the same as a fallback (`getSession()`). If grow-be is unreachable it goes to `/member-area`. | `GET /api/v1/users/me` |

Sign-out is `POST /api/auth/logout`, called from `AuthContext`, not a page.

---

## 4. Checkout and payment status (hub)

| URL | File | Access | Kind | What it does | Data |
|---|---|---|---|---|---|
| `/courses/checkout?courseId=[&code=]` (older links use `?slug=`) | `app/courses/checkout/page.tsx` | signed-in (proxy-protected) | client | Buy one course. See the note below. | `fetchCourseById` → `/api/courses/:id`; `getCourseOffer(courseId, coupon)` → `/api/purchases/courses/:id`; `startCourseCheckout` → `POST /api/purchases/checkout`; GA e-commerce events (`app/analytics/eventTracking.ts`) |
| `/checkout/status?reference=` | `app/checkout/status/page.tsx` | signed-in (in practice, after the Paystack return) | client | Paystack returns the buyer here. The page asks the server whether the payment went through, because the URL alone is never trusted. It keeps polling while the status is `pending`/`ongoing`. On `confirmed`/`already_confirmed` it fires the GA purchase event and offers to open the course on the LMS. | `verifyPayment(reference)` → `POST /api/purchases/verify` |

Checkout flow (`app/courses/checkout/page.tsx`)
1. The offer is loaded first: USD price, list price, sale flag, owned flag, and a coupon if the link carries `?code=` or one is typed in the page.
2. Already owned: the page redirects straight to the course on the LMS (`learningUrl()` → `lmsCourseUrl()`).
3. Free (or made free by a coupon): `startCourseCheckout` returns `{ free: true }` and the browser goes to the LMS course.
4. Paid: it sends a callback URL (`<origin>/checkout/status`), the GA client/session ids (`gaIds()`, used for server-side purchase tracking) and the coupon. grow-be creates a Paystack transaction and returns `authorizationUrl`, and the browser goes there. The charge is a one-time payment in naira at the configured USD→NGN rate (see `PaymentSettings`). Nothing renews and no card is stored.
5. Signed-out visitors get the login modal (`auth.openLogin()`), and the enrolment intent is saved so they come back.

---

## 5. Member area (hub), `/member-area/*`

`app/member-area/layout.tsx` (server): `requireArea("/member-area")`, `VerifiedSession`, `AreaShell` (sidebar nav plus PWA install and update prompts). `loading.tsx` shows a skeleton. Access: any signed-in role (`USER`, `TUTOR`, `ADMIN`, `SUPERADMIN`).

| URL | File | Kind | What it shows | Data |
|---|---|---|---|---|
| `/member-area` | `page.tsx` | client | Learner dashboard: welcome, stats, recent courses with progress, quick actions, suggested courses. | `/api/enrolments/my-enrolments`, `fetchCourses` → `/api/courses`, price helpers from `purchases-api` |
| `/member-area/users-courses` | `users-courses/page.tsx` | client | "My Courses": owned courses with search and a status filter. Each card links into the LMS. | `/api/enrolments/my-enrolments`, `lib/course-search.ts` |
| `/member-area/users-courses/[id]/learning` | `users-courses/[id]/learning/page.tsx` | server | Legacy URL. It redirects to `lmsCourseUrl(id)`. | none |
| `/member-area/progress` | `progress/page.tsx` | server (`force-dynamic`) | Progress per course and enrolment dates by month. | `verifyAuth()` (`lib/api-auth.ts`), then directly `GET /api/v1/enrolments/my-enrolments` with `backendHeaders()` |
| `/member-area/certificates` | `certificates/page.tsx` | client | The learner's certificates, each linking to the public `/certificates/[serial]`. | `/api/certificates/mine` |
| `/member-area/billing` | `billing/page.tsx` | client | "Purchases": one-time course payments plus any payments from the discontinued membership. | `getMyPayments()` → `/api/purchases/me` |
| `/member-area/profile` | `profile/page.tsx` | client | View and edit the profile (`member-profile/ProfileHeader`, `ProfileCard`, `ProfileForm`). Photo upload goes through Cloudinary. | `GET/PATCH /api/users/me`, `/api/uploads/signature` |
| `/member-area/settings` | `settings/page.tsx` | server, wrapping `StaffSettings` | Profile link, change password (links to `/auth/forgot-password`), email preferences, analytics consent. No payments section. | `EmailPreferences` → `/api/marketing/me` |

---

## 6. Tutor area (hub), `/tutor-area/*`

Layout as above, with `requireArea("/tutor-area")`. Access: `TUTOR`, `ADMIN`, `SUPERADMIN`.

| URL | File | Kind | What it shows | Data |
|---|---|---|---|---|
| `/tutor-area` | `page.tsx` → `components/staff/StaffOverview` | client | Live dashboard: sign-ups, payments, lessons completed, recent activity. grow-be scopes it to the tutor's own courses. | `fetchOverview()` → builder: `GET admin/overview` |
| `/tutor-area/courses` | `courses/page.tsx` → `components/staff/CourseStatsPage` (`canEdit={false}`) | client | Per-course learners, progress and completions for courses the tutor teaches. | builder: `GET admin/overview?days=7` |
| `/tutor-area/progress` | `progress/page.tsx` | server | Legacy URL. It redirects to `/tutor-area/courses`. | none |
| `/tutor-area/profile` | `profile/page.tsx` | client | Profile editor (`tutor-area/member-profile/*`). | `/api/users/me` |
| `/tutor-area/settings` | `settings/page.tsx` → `StaffSettings` (`showPayments={false}`) | client components | Account, email preferences and privacy. | `/api/marketing/me` |

---

## 7. Admin area (hub), `/admin-area/*`

Layout with `requireArea("/admin-area")`. Access: `ADMIN`, `SUPERADMIN`.

| URL | File | Kind | What it shows | Data |
|---|---|---|---|---|
| `/admin-area` | `page.tsx` → `StaffOverview` | client | Platform dashboard, 14 days. | builder: `GET admin/overview` |
| `/admin-area/courses` | `courses/page.tsx` | client | Course list with status, a "new course" form (title → `courseSlug()`, category) and thumbnails. | `builderApi().listCourses` → builder: `GET admin/courses`; `createCourse` → builder: `POST courses`; `fetchCategories` → `/api/categories` |
| `/admin-area/courses/[id]` | `courses/[id]/page.tsx`, `LessonEditor.tsx` | client | Course editor and builder. See the note below. | builder: `admin/courses/:id`, `admin/modules/*`, `admin/lessons/*`, `PATCH/DELETE courses/:id`, `GET admin/youtube`; `/api/uploads/signature` |
| `/admin-area/progress` | `progress/page.tsx` → `CourseStatsPage` (`canEdit`) | client | Learner progress per course, with links to edit. | builder: `GET admin/overview?days=7` |
| `/admin-area/profile` | `profile/page.tsx` | client | Profile editor (`admin-area/member-profile/*`). | `/api/users/me` |
| `/admin-area/settings` | `settings/page.tsx` → `StaffSettings` (`showPayments`) | client | Adds `PaymentSettings` (the USD→NGN rate used at checkout: the live rate or a fixed one) to the account, email and privacy sections. | `/api/payments/rate`, `GET/PATCH /api/payments/settings` |

Course editor (`app/admin-area/courses/[id]/page.tsx`, about 770 lines)
- Uses `builderApi()` from `lib/course-builder-api.ts`. Every call goes through `/api/builder/*`, which only forwards the method and path patterns in its `ALLOWED` list (UUID-checked).
- `CourseDetails` panel: title, slug, description, category, USD price and list price, publish status, and a thumbnail uploaded with `uploadFile()` (`lib/upload.ts`: it gets a signature from `/api/uploads/signature`, then uploads from the browser straight to Cloudinary). It saves with `PATCH courses/:id`.
- Modules: add (`POST admin/courses/:id/modules`), rename and delete (`PATCH/DELETE admin/modules/:id`), and reorder modules and lessons in one call (`PUT admin/courses/:id/order`).
- Lessons: add (`POST admin/modules/:id/lessons`), rename and delete (`PATCH/DELETE admin/lessons/:id`).
- `LessonEditor.tsx`: lesson contents (TEXT, VIDEO, AUDIO, DOCUMENT, HTML) are saved as a whole list with `PUT admin/lessons/:id/contents`. The quiz is saved with `PUT/DELETE admin/lessons/:id/quiz`. A YouTube URL is looked up with `GET admin/youtube?url=` to get its title and duration.
- "View in LMS" links use `lmsCourseUrl()`.
- The super admin opens the same page at `/su-area/courses/[id]`. `useCourseEditorBase()` (`lib/staff-area.ts`) keeps links inside whichever area it was opened from.

---

## 8. Super admin area (hub), `/su-area/*`

Layout with `requireArea("/su-area")`. Access: `SUPERADMIN` only. Every page is a client component, uses `app/su-area/ui.tsx` primitives, and calls grow-be through `/api/builder/*` (`lib/ops-api.ts` `opsCall`, `lib/admin-api.ts`, `lib/marketing-api.ts`).

| URL | File | What it shows / does | Builder endpoints |
|---|---|---|---|
| `/su-area` | `page.tsx` → `StaffOverview` | Platform dashboard. | `GET admin/overview` |
| `/su-area/users` | `users/page.tsx` | Paged user list with search and role change. | `GET admin/users`, `PATCH admin/users/:id/role` |
| `/su-area/users/[id]` | `users/[id]/page.tsx` | One user: profile, enrolments, payments, certificates. Actions: resend verification, verify email, password reset, sign out everywhere, unlock, suspend or unsuspend, grant or revoke a course, issue a certificate, delete the account. | `GET/DELETE admin/users/:id`, `POST admin/users/:id/{resend-verification,verify-email,password-reset,sign-out,unlock,suspend,unsuspend,courses}`, `POST admin/users/:id/courses/:courseId/revoke`, `POST admin/certificates`; course picker uses `/api/courses` |
| `/su-area/reviews` | `reviews/page.tsx` | Final-project and milestone submissions to grade. | `GET admin/reviews`, `POST admin/reviews/{project,milestone}/:id/grade` |
| `/su-area/certificates` | `certificates/page.tsx` | All certificates: revoke or reinstate. | `GET admin/certificates`, `POST admin/certificates/:id/{revoke,reinstate}` |
| `/su-area/payments` | `payments/page.tsx` | Payments with a summary. Recheck with Paystack, or refund. | `GET admin/payments`, `GET admin/payments-summary`, `GET admin/payments/:ref`, `POST admin/payments/:ref/{recheck,refund}` |
| `/su-area/coupons` | `coupons/page.tsx` | Create and edit coupons, list redemptions. Share links use `NEXT_PUBLIC_SITE_URL`. | `GET/POST admin/coupons`, `PATCH admin/coupons/:id`, `GET admin/coupons/:id/redemptions`; `/api/courses` |
| `/su-area/emails` | `emails/page.tsx`, `AutoReminders.tsx`, `InactiveLearners.tsx`, `badges.tsx` | Marketing email: overview, subscribers (invite, add all accounts, unsubscribe, delete, CSV export), campaign list and create, automatic course reminders (settings, preview, run now). | `GET admin/email/{overview,subscribers,subscribers/export,campaigns,auto-reminders,auto-reminders/preview,inactive-learners}`, `POST admin/email/{subscribers,subscribers/add-accounts,campaigns}`, `POST admin/email/subscribers/:id/unsubscribe`, `DELETE admin/email/subscribers/:id`, `PUT admin/email/auto-reminders`, `POST admin/email/auto-reminders/run` |
| `/su-area/emails/[id]` | `emails/[id]/page.tsx` | Campaign editor: audience (with live count, including inactive learners for N days), subject and body, preview, test send, send, cancel, duplicate, delete. | `GET/PATCH/DELETE admin/email/campaigns/:id`, `POST admin/email/campaigns/preview`, `POST admin/email/campaigns/:id/{test,send,cancel,duplicate}`, `GET admin/email/audience`; `/api/courses` |
| `/su-area/site` | `site/page.tsx` | Site banner (message, link, on/off) and maintenance mode (message, end time). `proxy.ts` and `SiteBanner` read this through `GET /api/v1/site/status`. | `GET/PUT admin/site` |
| `/su-area/courses` | `courses/page.tsx` | Re-exports `admin-area/courses/page`. | as admin |
| `/su-area/courses/[id]` | `courses/[id]/page.tsx` | Re-exports the admin course editor. | as admin |
| `/su-area/content` | `content/page.tsx` | Content health report (broken media and links, empty lessons). Run on demand. | `GET admin/content-health`, `POST admin/content-health/run` |
| `/su-area/analytics` | `analytics/page.tsx` → `StaffOverview` (30 days) | Same dashboard over 30 days. | `GET admin/overview?days=30` |
| `/su-area/insights` | `insights/page.tsx` | Funnel (visits → sign-up → purchase), learning per course with drill-down, and search terms. | `GET admin/insights/{funnel,learning,search}`, `GET admin/insights/learning/:courseId` |
| `/su-area/health` | `health/page.tsx` | System health (grow-be, DB, mail, payment provider), recent server errors with resolve, alert settings, send digest now. Shows the configured API base. | `GET admin/{health,errors,alerts}`, `POST admin/errors/:id/resolve`, `PUT admin/alerts`, `POST admin/alerts/digest` |
| `/su-area/audit` | `audit/page.tsx` | Audit log of admin actions. | `GET admin/audit` |
| `/su-area/settings` | `settings/page.tsx` → `StaffSettings` (`showPayments`) | Same as admin settings. | `/api/payments/*`, `/api/marketing/me` |
| `/su-area/profile` | `profile/page.tsx` | Profile editor (`su-area/member-profile/*`). | `/api/users/me` |

`lib/rbac.ts` still lists `/su-area/progress`, but no page exists there, so it 404s.

---

## 9. Learning site (lms host), `app/lms/*`

Browser URLs on `lms.alcance.ng` have no `/lms` prefix. `lms.alcance.ng/lms/x` 308-redirects to `/x`. The hub-style paths `/courses`, `/dashboard`, `/my-learning`, `/learning` and `/home` 307-redirect to the LMS home. Every lms page needs a session: without one, `proxy.ts` redirects to `HUB_URL/auth/login?redirect=<lms url>`. The whole host is `noindex`.

| Browser URL (lms host) | File | Kind | What it does | Data |
|---|---|---|---|---|
| (layout) | `app/lms/layout.tsx`, `LmsShell.tsx` | server, client shell | Learning shell with header and links back to the hub. `LmsBaseContext` gives `""` on the lms host and `"/lms"` when opened on the hub locally, so links work on both. Any signed-in user may open the LMS. Each course opens only for owners and staff, and grow-be enforces that on every lesson request. | none |
| `/` | `app/lms/page.tsx` | client | "My learning": owned courses with progress, and free courses to start (paid ones link to the hub). | `fetchMyCourses()` → `/api/enrolments/my-enrolments`, `/api/courses?skip=0&take=100`, `enrolInFreeCourse()` → `POST /api/enrolments/enrol` |
| `/courses/[id]?lesson=&project=1` | `app/lms/courses/[id]/page.tsx` (about 1460 lines), `loading.tsx` | client | Lesson player. See the note below. | `/api/users-courses/:id`, `/api/users-courses/lessons/:id/progress`, `/api/users-courses/quizzes/:id/submit`, `/api/users-courses/projects/:id/submit`, `getCourseOffer` → `/api/purchases/courses/:id` |
| any other path | `app/lms/[...rest]/page.tsx` | server | Calls `notFound()` so the LMS 404 is shown instead of the hub 404. | none |
| (404) | `app/lms/not-found.tsx` | server | 404 with links to the LMS home and the hub. | none |
| (loading) | `app/lms/loading.tsx` | server | Skeleton. | none |

Lesson player (`app/lms/courses/[id]/page.tsx`)
- Loads the learner's course tree with `fetchLearnerCourse` (modules → lessons → contents and quizzes, with per-lesson progress and the final project). It waits for `auth.authReady` so a slow session read doesn't flash a signed-out view.
- The current lesson is `?lesson=<id>`, else the first incomplete lesson, else the first lesson. `?project=1` opens the final project. Next and previous use `orderedLessons()` from `lib/lms.ts`, and navigation goes through `router.push(..., { scroll: false })`.
- Content blocks: YouTube (`components/YouTubePlayer`, iframe API on youtube-nocookie, resuming at the saved `positionSeconds`), native video and audio, document links, TEXT, and HTML sanitised with DOMPurify (`lib/sanitize-html.ts`).
- Progress: playback reports `positionSeconds` and `watchedPercent` to `POST /api/users-courses/lessons/:id/progress` (sent with `keepalive`). A lesson with no quiz completes at 90 % watched or at the end (`COMPLETE_AT = 90`). Lessons with a quiz complete only when the quiz is passed. When a video can't play, or for non-video lessons, "Mark complete" saves `{ completed: true }`.
- `QuizPanel` uses `submitQuiz` and shows the score, pass or fail, and the attempt number. `ProjectPanel` submits repository URLs (`submitProject`) and lists submissions with grade and feedback.
- `ModuleCelebration` appears on module or course completion, with share links from `lib/share-progress.ts`. GA learning events (`trackLearning`) include course_start, lesson_start, lesson_complete, module_complete, course_complete, quiz_submit and project_submit.
- `MobileLessonBar` gives prev and next controls on small screens. A sidebar shows the module and lesson list with completion ticks and course progress.
- A 403 renders `NotOwned`, which calls `getCourseOffer` and offers to buy the course on the hub or enrol free. A 404 means the course is gone. Other errors show a retry.

---

## 10. Utility pages

| URL | File | Access | Kind | What it does |
|---|---|---|---|---|
| `/maintenance` | `app/maintenance/page.tsx` | public | server (`force-dynamic`) | `proxy.ts` rewrites to it (HTTP 503 with `Retry-After`) when maintenance mode is on for non-admins, or when grow-be is unreachable (`?reason=unavailable`). Reads the message and end time from `GET /api/v1/site/status` and reloads itself. |
| `/offline` | `app/offline/page.tsx`, `RetryButton.tsx` | public | server (static) | The service worker's offline fallback, precached through `manifestTransforms` in `next.config.ts`. The service worker is currently not registered (see OPERATIONS.md), so this only renders when visited directly. |
| `/unauthorized` | `app/unauthorized/page.tsx` | public | client | "No access" page with actions by role (`getDefaultRouteForRole`). Not normally reached, because wrong-role visitors are redirected to their own area. |

---

## 11. Route handlers, `app/api/**`

All handlers run on the server. They forward to `API_BASE_URL/api/v1/...` with `backendHeaders(req)`, which adds `X-API-Key` from `API_KEY` and `x-client-ip` (`x-real-ip`, else the right-most `x-forwarded-for` entry). If `API_KEY` is unset, most of them return 500 "Server misconfiguration". The user's token comes from the `Authorization` header, which `proxy.ts` sets from the httpOnly cookie for every `/api/*` request and strips from what the browser sent, falling back to the `accessToken` cookie. grow-be enforces roles. Cross-site signed-in writes are refused by `proxy.ts` with a 403.

`proxy.ts` additionally requires a session (returns 401 JSON otherwise) for `/api/admin`, `/api/tutor`, `/api/builder` and `/api/uploads`.

### Auth (set and clear the httpOnly cookies; tokens are removed from the response body by `signInResponse()` in `lib/session-cookies.ts`)

| Route | Methods | grow-be | Notes |
|---|---|---|---|
| `/api/auth/login` | POST | `/auth/login` | Sets `accessToken` (15 min), `refreshToken` (30 days) and `signedIn`. On `*.alcance.ng` the cookies use `Domain=.alcance.ng`, so they also work on lms. |
| `/api/auth/register` | POST | `/auth/register` | |
| `/api/auth/google` | POST | `/auth/google` | Google Identity Services credential. |
| `/api/auth/verify-otp` | POST | `/auth/verify-otp` | Email verification; signs in. |
| `/api/auth/resend-verification` | POST | `/auth/resend-verification` | |
| `/api/auth/forgot-password` | POST | `/auth/forgot-password` | |
| `/api/auth/resend-reset` | POST | `/auth/resend-reset` | |
| `/api/auth/reset-password` | POST | `/auth/reset-password` | |
| `/api/auth/logout` | POST | `/auth/logout` | Clears every copy of the cookies, host-only and `.alcance.ng`. |

Token refresh is not a route: `proxy.ts` calls `POST /api/v1/auth/refresh` when the access token has less than 60 s left, and deduplicates concurrent refreshes per refresh token.

### Account, catalogue, learning

| Route | Methods | grow-be | Used by |
|---|---|---|---|
| `/api/users/me` | GET, PATCH, DELETE | `/users/me` | `AuthContext`, `AppInitializationContext`, profile pages, login page |
| `/api/courses` | GET | `/courses` (query passed through) | `lib/courses-api.ts`, lms home, su-area pickers |
| `/api/courses/[id]` | GET | `/courses/:id` | `fetchCourseById` (checkout) |
| `/api/categories` | GET | `/categories` | course editor |
| `/api/course-search` | GET | `/courses/search-index`, `/courses`, `/categories` | `HeaderSearch`; `revalidate = 300` |
| `/api/search-log` | POST | `/search/log` | `logSearch()` (beacon); feeds su-area insights |
| `/api/enrolments/enrol` | POST | `/enrolments/enrol` | free-course enrolment |
| `/api/enrolments/my-enrolments` | GET | `/enrolments/my-enrolments` | member dashboard, My Courses, lms home, `useOwnedCourseIds` |
| `/api/users-courses/[id]` | GET | `/users-courses/:id` | lesson player course tree |
| `/api/users-courses/lessons/[id]/progress` | POST | `/users-courses/lessons/:id/progress` | lesson player (`withAuth`) |
| `/api/users-courses/quizzes/[id]/submit` | POST | `/users-courses/quizzes/:id/submit` | lesson player (`withAuth`) |
| `/api/users-courses/projects/[id]/submit` | POST | `/users-courses/projects/:id/submit` | lesson player (`withAuth`) |
| `/api/users-courses/milestones/[id]/submit` | POST | `/users-courses/milestones/:id/submit` | `submitMilestone` in `lib/users-courses-api.ts` (`withAuth`). No UI calls it today. |
| `/api/certificates/mine` | GET | `/certificates/mine` | member certificates |
| `/api/uploads/signature` | POST | `/uploads/signature` | `lib/upload.ts` (Cloudinary signed upload) |

### Allow-list proxies (anything not listed returns 404)

| Route | Allowed | grow-be | Used by |
|---|---|---|---|
| `/api/purchases/[...path]` | `GET me`, `POST checkout`, `POST verify`, `GET courses/:uuid` | `/purchases/*` | `lib/purchases-api.ts` |
| `/api/payments/[...path]` | `GET rate`, `GET settings`, `PATCH settings` | `/payments/*` | `PaymentSettings` (admin and su settings) |
| `/api/marketing/[...path]` | `POST subscribe/confirm/unsubscribe/resubscribe`, `GET preferences`, `GET/PUT me`, `GET reminders`, `POST reminders/stop`, `POST reminders/resume` | `/marketing/*` | `lib/marketing-api.ts`. `unsubscribe` and `reminders/stop` also accept a one-click, form-encoded POST from mail apps with the token in `?t=`. |
| `/api/builder/[...path]` | the `ALLOWED` regex list in the file: `admin/*` course editor, users, payments, reviews, certificates, health, insights, coupons, site and email routes, plus `POST courses` and `PATCH/DELETE courses/:uuid` | `/<path>` | `lib/course-builder-api.ts`, `lib/admin-api.ts`, `lib/ops-api.ts`, `lib/marketing-api.ts` |

When grow-be adds an admin endpoint, add its pattern to `ALLOWED` in `app/api/builder/[...path]/route.ts`, otherwise the UI gets a 404.

### Handlers with no caller (candidates for removal)

| Route | grow-be | Status |
|---|---|---|
| `/api/admin/stats` | `GET /admin/overview` | Not called anywhere. Dashboards use `/api/builder/admin/overview`. |
| `/api/tutor/courses` | `GET /courses/tutor/:id`, `POST /courses` | Not called anywhere. |
| `/api/site-status` | `GET /site/status` | Only listed in `MAINTENANCE_OPEN` in `proxy.ts`. `SiteBanner`, `maintenance` and `proxy.ts` call grow-be directly. |

---

## 12. Not routed / leftovers

- `arch/` (`arch/[slug]/route.ts`, `arch/archmiddleware.ts`) sits outside `app/`, so Next never routes it, and nothing imports it. It is old middleware and route code, still tracked in git and included by `tsconfig.json` (`**/*.ts`).
- `app/member-area/settings/PrivacyAnalytics.tsx` is not imported. `StaffSettings` uses `app/admin-area/settings/PrivacyAnalytics.tsx`.
