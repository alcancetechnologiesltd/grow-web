# Grow platform hardening plan

Drafted 2026-12-25, before any more courses are built. Covers grow.alcance.ng (the public shop), lms.alcance.ng (learning) and grow-api.alcance.ng.

Sources:
- three read-only code reviews of grow-web and grow-be: SEO, mobile UI and UX, security;
- checks of the live sites on 2026-12-25.

Nothing has been changed yet.

## Where we stand

| Area | State today |
|---|---|
| SEO basics | Good. Course pages are rendered on the server, with titles, descriptions, canonical links, share images, Course + Breadcrumb structured data, a dynamic sitemap, and robots rules that keep the LMS and private areas out of Google. |
| Search ranking | Held back by slow uncached pages, half the curriculum hidden from Google, no category pages, no links between courses, and no Search Console setup in the code. |
| Mobile UI | The courses page shows only categories on the first screen. The course page puts the Buy button at the very bottom. |
| Security | Payments, paid-lesson access, admin roles and input validation are solid. Login and reset protections can be bypassed, and the web app sends no security headers. |
| UX speed | Spinners instead of skeletons, a banner that shifts every page, and every filter tap waits on the server. |

## Phase 1: urgent security fixes (about 1 to 2 days)

Do these first. All three can be exploited today.

1. **Rate limits can be bypassed with a fake IP header.**
   - The problem: all three sites sit behind Cloudflare, nginx keeps whatever `X-Forwarded-For` the visitor sends, and grow-web passes its first entry to grow-be as the client IP. Anyone can send a new fake IP on every request, which makes the limits on login (5 a minute), the reset code and the verification code useless. The IP blocklist can be dodged the same way.
   - Fix in nginx: use the real-IP module with Cloudflare's address ranges, `real_ip_header CF-Connecting-IP`, and `proxy_set_header X-Forwarded-For $remote_addr`.
   - Fix in grow-web (`lib/backend.ts` `clientIpFrom`): read `X-Real-IP` only.
   - Fix in grow-be (`common/middleware/ip-block.middleware.ts`): same change.
   - Optionally, firewall the origin so only Cloudflare can reach ports 80 and 443.
2. **No per-account lockout.** The `failedLoginAttempts` and `lockedUntil` fields exist but are never set.
   - Lock an account for a growing period after repeated failed logins.
   - Cap reset and verification emails per address per hour. This also protects the Gmail sending quota.
3. **A password-reset code logs you straight in.** `POST /auth/verify-otp` accepts any recent code, including a reset code or one for an already-verified account, and returns a session.
   - Fix: require the code's purpose to be email verification, and the account to be unverified (`otp.service.ts` `verifyOtp`).

Checked on the server on 2026-12-25: the Prisma Studio exposure the review flagged is **not live**. Nothing listens on ports 5555 or 5556, and no Studio process runs in PM2. The script `grow-be/deploy-prisma.sh` and the default `admin`/`password` in `scripts/prisma-studio-proxy.js` should still be removed so nobody starts it by accident.

## Phase 2: mobile courses page and course page (about 2 to 3 days)

The fixes you asked about, plus the biggest conversion problem found.

1. **Category chips on mobile.**
   - Below the desktop breakpoint, replace the stacked list of categories with:
     - a compact search box;
     - one horizontally scrollable row of category chips;
     - both in a bar that stays at the top while scrolling.
   - The active chip scrolls into view.
   - Shrink the page heading on phones and drop the "Filters" title.
   - Desktop keeps the current sidebar.
   - Result: courses start within the first screen.
   - Where: `app/courses/CoursesClient.tsx:284-373`.
2. **Instant filtering.**
   - Today every category tap or search reloads the page from the server, which refetches all courses before the chip even lights up.
   - Update the address bar without a server round trip, so filtering happens at once on the phone.
3. **Buy bar that stays on screen** on the course page, for mobile only.
   - It shows the price, the struck-through full price and Buy (or Continue).
   - Today the price card comes after the whole curriculum, so on a phone the Buy button is at the very bottom.
   - Stack the cookie banner so it doesn't cover the bar.
4. **Bigger tap targets** for the Buy and Continue buttons on course cards. They are about 28px tall today; make them 44px.
5. **Footer** on the catalogue, course, checkout and payment-result pages. Today they have no legal or support links.

## Phase 3: SEO and search ranking (about 3 to 4 days)

1. **Don't let a backend hiccup remove a course from Google.** If the API fails while Google crawls, the course page answers "Course Not Available" with noindex. Return a 5xx error instead, and do the same for an empty catalogue.
2. **Fix caching.**
   - nginx adds `Cache-Control: no-store` to every response, including JavaScript, CSS and fonts. Every visit re-downloads everything, and the browser can't restore pages instantly on Back.
   - Limit it to pages, and let the static files be cached for a year.
   - Turn on HTTP/2 and compression.
3. **Cache the catalogue and course pages for a few minutes**, as the home page already is. Today every visit and every crawl waits on the backend. Show "Continue" for owned courses from the browser afterwards; the code for this already exists.
4. **Put the whole curriculum in the page.** Only module 1 is in the HTML today; the other modules appear only when clicked, so Google never sees most lesson titles. Render all of them, collapsed.
5. **Make courses eligible for Google's course rich results.** Add a course workload (for example "PT40H") and the instructor to the Course structured data (`lib/seo.ts`).
6. **Category pages that can rank.**
   - Give each category a page, for example `/courses/category/cyber-security`, with:
     - its own heading;
     - a short introduction;
     - its own title and description;
     - a sitemap entry;
     - a list of its courses for Google.
   - Today categories are only a filter on `/courses`, so nothing can rank for "cyber security course".
7. **Link courses together.** Add a "More in this category" row on course pages, make the category badge a link, and add a breadcrumb.
8. **Search Console.** Add the Google verification tag (unless the domain is already verified by DNS) and submit the sitemap.
9. **Smaller fixes:**
   - Update the home and catalogue descriptions to cover Programming, Cyber Security and DevOps.
   - Use a resized share image on course pages: the full-size PNG can be up to 3 MB, which breaks WhatsApp previews.
   - Add a `lastModified` date to each sitemap entry.
   - Add noindex on preview hosts such as vercel.app.
   - Make the social links in the structured data match the footer.

## Phase 4: security hardening (about 3 to 5 days)

1. **Security headers** on grow and lms:
   - HSTS;
   - a Content-Security-Policy that allows GTM and GA, Cloudinary, YouTube and Google sign-in;
   - `frame-ancestors` / X-Frame-Options, to stop the checkout and admin pages being framed;
   - X-Content-Type-Options, Referrer-Policy and Permissions-Policy;
   - hide `x-powered-by`.

   HSTS can also be switched on in Cloudflare.
2. **Session token.**
   - The problem: the login token is stored where page scripts can read it (a cookie shared across all of `*.alcance.ng`, plus browser storage) and lasts 30 days. A script injected on any alcance.ng site, including the other apps on the same server, could steal sessions.
   - Fix: keep the token in an httpOnly cookie set only by the server, stop putting it in browser storage, shorten its lifetime, and add a refresh cookie and a check of where requests come from.
   - **This logs everyone out once.**
3. **Reset and verification codes appear in email link URLs** on pages that load Google Analytics, so the email address and code can reach Google. Move the code to the part of the URL browsers don't send, or to a one-time token, and don't load analytics on `/auth` pages.
4. **Old API key in Postman collections committed to git.** Files: `grow-web/auth.json`, `users.json`, `users-courses.json`, and the `*_collection.json` files in grow-be.
   - It isn't the current production key, but rotate it anywhere it might still work.
   - Untrack the files and add them to `.gitignore`.
5. **The deploy scripts commit everything (`git add -A`) before pushing.** That is how these files reached git. Make the scripts refuse to deploy uncommitted changes instead, and add a secret scanner.
6. **Coupon limits can be beaten** by several people using a limited code at the same moment. Enforce the limit in the same database update that redeems the code.
7. **Account discovery.** Registering with a used email says "Email already in use", so anyone can find out who has an account. Answer "check your email" either way, and add a limit on registrations.
8. **Smaller fixes:**
   - Stop the redirect after login sending users to another site (paths starting with `/\`).
   - Only allow the grow and lms sites as the payment return address.
   - Delete the unused video proxy route and the unused `/api/users/[id]` route.
   - Make signed video and document links expire.
   - Use DOMPurify for lesson HTML in the browser.
   - Don't cache admin and member pages in the offline app.
   - Use a separate secret for unsubscribe links.
   - Bring the password rules for reset and change in line with registration.
9. **Updates:** run `pnpm audit` on both repos, then:
   - update Next.js and React to the latest 16.x and 19.2.x;
   - plan to replace `next-pwa`, which is no longer maintained (Serwist is the usual successor);
   - plan to update Prisma 5 to the current version.

Already sound, so no work needed:
- payment webhooks are signed and checked, prices come from the database, and amounts and currency are re-checked with the provider;
- paid lessons, quizzes and projects are checked against enrolment;
- admin routes require the right role, read from the database on every request;
- input validation strips unknown fields;
- no secrets are in either repo's history or in the browser code;
- the database and Redis are only reachable from the server itself.

## Phase 5: better UX (about 3 to 4 days)

1. **Loading skeletons** for the catalogue, course page, dashboard and lesson player. Today there is no loading state at all, or a full-screen spinner.
2. **Remove the extra "Verifying access…" spinner** on the dashboard: the server has already checked the session. Also fix the double spinner in the LMS.
3. **Site banner without the jump.** The banner is fetched after the page loads and pushes the whole page down. Render it on the server.
4. **Lesson player on mobile:** a bar that stays on screen with Previous, Lessons and Next, plus progress. Today the lesson list button scrolls away, and Previous/Next are only at the very bottom.
5. **Dashboard on mobile:** show "Continue learning" first and put the three statistics in one compact row.
6. **Home on mobile:**
   - Featured courses 5 to 8 can't be reached on phones, because the arrows are desktop-only. Make it a swipeable row.
   - Fix the category counts, which are based on only 8 courses.
   - Shorten the hero.
7. **Accessibility:**
   - make the focus outline visible (it is at 16% opacity today);
   - add a skip-to-content link;
   - make the hidden mobile menus unreachable by keyboard when closed;
   - close the mobile menu on Escape;
   - respect reduced motion.
8. **Offline app:** add an offline page, split the app icons so they aren't cropped, and stop the installed app opening straight to a spinner.
9. **Smaller home page code.** The whole home page is shipped as browser code; make the static sections server-rendered.

## Decisions for you

1. **Order.** Recommended: Phase 1, then Phase 2, then Phases 3 to 5 in any order. Phase 2 can run in parallel with Phase 1 because they touch different code.
2. **Session change (Phase 4.2)** logs every learner out once. When should it go live?
3. **Category page addresses:** `/courses/category/<slug>` (recommended) or `/categories/<slug>`.
4. **Search Console:** is grow.alcance.ng already verified, for example through DNS? If not, I'll add the verification tag; you would need to copy the code from Search Console.

## How each phase ships

- Each phase is a branch with its own commits, checked with `pnpm build` and lint.
- The page changes are tested on a phone-sized browser window, with screenshots.
- grow-be changes are deployed as usual. Phases 1 to 3 need no database migration, because the lockout fields already exist. The session change in Phase 4 may need one, and would be run on the server before deploy.
- The nginx changes run on the server, with `nginx -t` before reload.
- Nothing is pushed or deployed without your go-ahead.
