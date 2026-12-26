This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## Analytics

This project supports Google Analytics (GA4). Analytics are disabled by default until the user grants consent. See `docs/analytics.md` for setup and verification instructions.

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
