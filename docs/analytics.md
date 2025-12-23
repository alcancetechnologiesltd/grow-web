# Analytics (Google Analytics)

This project uses Google Analytics (GA4) for anonymous usage statistics. Analytics are disabled by default until a user explicitly grants consent.

## Setup

1. Add your GA4 Measurement ID to your environment variables:

   - Local: add to `.env.local`
     ```bash
     NEXT_PUBLIC_GA_ID=G-DXWBVX51J6
     ```
   - Production: set `NEXT_PUBLIC_GA_ID` on your host (Vercel, Netlify, etc.)

2. The app includes a cookie consent banner and a privacy setting under **Member area → Settings → Privacy & Analytics**.

## How it works

- The site will only load the Google tag when the user accepts analytics.
- If the user denies or clears consent, no analytics script will be loaded and pageviews will not be sent.
- Consent is stored in a cookie named `ga_consent` (`granted` / `denied` / `unset`).

## Verifying

- Open Developer Tools → Network and look for requests to `googletagmanager.com` after granting consent.
- In the console: `document.cookie` should include `ga_consent=granted` and `window.gtag` should be defined after the script loads.
- Check GA4 Realtime reports to see live events.

If you want me to open a PR, add automatic tests, or add a privacy modal that delays non-essential scripts until consent, tell me which you'd prefer.
