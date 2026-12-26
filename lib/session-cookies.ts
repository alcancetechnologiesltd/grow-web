/**
 * The sign-in cookies, set and cleared only by this app's server (proxy.ts
 * and the /api/auth routes). Page scripts never see the tokens.
 *
 * - accessToken: a 15-minute grow-be JWT, httpOnly. Route handlers and
 *   proxy.ts send it to grow-be.
 * - refreshToken: a 30-day grow-be JWT, httpOnly. proxy.ts swaps it for a
 *   new pair when the access token has run out.
 * - signedIn: "1", readable by page scripts, so the page knows to show the
 *   signed-in header before it has asked the server. Carries no secret.
 *
 * On *.alcance.ng the cookies are scoped to .alcance.ng, so a sign-in on
 * grow.alcance.ng also works on lms.alcance.ng. Elsewhere (localhost,
 * previews) they stay on the host.
 */

import { NextResponse } from "next/server";

export const ACCESS_COOKIE = "accessToken";
export const REFRESH_COOKIE = "refreshToken";
export const SIGNED_IN_COOKIE = "signedIn";

/** Fallbacks for when grow-be doesn't say (it sends expires_in). */
const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

export type SessionTokens = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
};

/** Host name without the port, lower-case. */
function hostname(host: string | null | undefined): string {
  return (host || "").toLowerCase().split(":")[0];
}

/** ".alcance.ng" for the live sites, null (host-only) elsewhere. */
export function cookieDomain(host: string | null | undefined): string | null {
  const h = hostname(host);
  return h === "alcance.ng" || h.endsWith(".alcance.ng") ? ".alcance.ng" : null;
}

/** Secure everywhere except plain-http local development. */
function secure(host: string | null | undefined): boolean {
  const h = hostname(host);
  return !(
    process.env.NODE_ENV !== "production" &&
    (h === "localhost" || h === "127.0.0.1")
  );
}

function cookie(
  name: string,
  value: string,
  maxAge: number,
  host: string | null | undefined,
  opts: { httpOnly: boolean; domain: string | null },
): string {
  return [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    opts.domain ? `Domain=${opts.domain}` : null,
    opts.httpOnly ? "HttpOnly" : null,
    secure(host) ? "Secure" : null,
    "SameSite=Lax",
  ]
    .filter(Boolean)
    .join("; ");
}

/**
 * Set-Cookie headers that remove every copy of the sign-in cookies: the
 * shared .alcance.ng one and any host-only one (older sign-ins set both).
 */
export function clearSessionHeaders(host: string | null | undefined): string[] {
  const domain = cookieDomain(host);
  const out: string[] = [];
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, SIGNED_IN_COOKIE]) {
    out.push(cookie(name, "", 0, host, { httpOnly: false, domain: null }));
    if (domain) out.push(cookie(name, "", 0, host, { httpOnly: false, domain }));
  }
  return out;
}

/**
 * Set-Cookie headers for a new or renewed session. On the live sites any
 * host-only copies from before 2026-12-27 are cleared too, so the browser
 * never sends two accessToken cookies.
 */
export function sessionHeaders(
  tokens: SessionTokens,
  host: string | null | undefined,
): string[] {
  const domain = cookieDomain(host);
  const accessAge =
    tokens.expires_in && tokens.expires_in > 0 ? tokens.expires_in : ACCESS_MAX_AGE;
  const out: string[] = [];
  if (domain) {
    for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, SIGNED_IN_COOKIE]) {
      out.push(cookie(name, "", 0, host, { httpOnly: false, domain: null }));
    }
  }
  out.push(
    cookie(ACCESS_COOKIE, tokens.access_token, accessAge, host, {
      httpOnly: true,
      domain,
    }),
  );
  if (tokens.refresh_token) {
    out.push(
      cookie(REFRESH_COOKIE, tokens.refresh_token, REFRESH_MAX_AGE, host, {
        httpOnly: true,
        domain,
      }),
    );
    out.push(
      cookie(SIGNED_IN_COOKIE, "1", REFRESH_MAX_AGE, host, {
        httpOnly: false,
        domain,
      }),
    );
  }
  return out;
}

export function appendSetCookies(res: NextResponse, headers: string[]): NextResponse {
  for (const h of headers) res.headers.append("Set-Cookie", h);
  return res;
}

/** Token fields grow-be may put in a response body: never sent to the page. */
const TOKEN_FIELDS = [
  "access_token",
  "accessToken",
  "token",
  "refresh_token",
  "refreshToken",
  "expires_in",
];

/**
 * Turn a grow-be sign-in answer (login, Google, email verification) into the
 * page's answer: the tokens move into cookies and out of the body, which
 * keeps `user` and `message`. Answers without a token pass through as-is.
 */
export function signInResponse(
  status: number,
  text: string,
  contentType: string,
  host: string | null | undefined,
): NextResponse {
  let json: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === "object") json = parsed;
  } catch {
    json = null;
  }
  const access =
    json && status >= 200 && status < 300
      ? (json.access_token ?? json.accessToken ?? json.token)
      : undefined;

  if (!json || typeof access !== "string" || !access) {
    return new NextResponse(text, {
      status,
      headers: { "Content-Type": contentType },
    });
  }

  const refresh = json.refresh_token ?? json.refreshToken;
  const expires = json.expires_in;
  const body = { ...json };
  for (const f of TOKEN_FIELDS) delete body[f];

  const res = NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
  return appendSetCookies(
    res,
    sessionHeaders(
      {
        access_token: access,
        refresh_token: typeof refresh === "string" ? refresh : undefined,
        expires_in: typeof expires === "number" ? expires : undefined,
      },
      host,
    ),
  );
}

/**
 * Seconds until a JWT's exp, from its payload (not verified: grow-be does
 * that). -Infinity when unreadable. Also returns its typ claim.
 */
export function readJwt(token: string): { secondsLeft: number; typ: unknown } {
  try {
    const part = token.split(".")[1];
    if (!part) return { secondsLeft: -Infinity, typ: undefined };
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(
      typeof atob === "function"
        ? atob(b64.padEnd(Math.ceil(b64.length / 4) * 4, "="))
        : Buffer.from(b64, "base64").toString("utf8"),
    ) as { exp?: unknown; typ?: unknown };
    const secondsLeft =
      typeof json.exp === "number" ? json.exp - Date.now() / 1000 : -Infinity;
    return { secondsLeft, typ: json.typ };
  } catch {
    return { secondsLeft: -Infinity, typ: undefined };
  }
}
