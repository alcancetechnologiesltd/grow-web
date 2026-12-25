import { headers as nextHeaders } from "next/headers";
import { unstable_rethrow } from "next/navigation";

/**
 * Headers for every server-side request to grow-be: the API key plus the
 * visitor's IP (x-client-ip), so grow-be rate-limits per visitor rather than
 * per web server.
 *
 * Pass the incoming request when there is one (route handlers, proxy.ts).
 * Without it (server components, server helpers) the request headers are
 * read with next/headers.
 */
const API_KEY = process.env.API_KEY;

type HeaderSource = { get(name: string): string | null };

/**
 * The visitor's IP: x-real-ip, which our nginx always overwrites with the
 * address Cloudflare saw (and Vercel sets the same way), else the right-most
 * x-forwarded-for entry, the one added by the nearest proxy.
 *
 * Never the left-most x-forwarded-for entry: a visitor can put any value
 * there, and trusting it let anyone dodge grow-be's rate limits.
 */
export function clientIpFrom(h: HeaderSource | null | undefined): string | null {
  if (!h) return null;
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const last = h.get("x-forwarded-for")?.split(",").pop()?.trim();
  return last || null;
}

export async function backendHeaders(
  req?: Request,
  extra?: Record<string, string>,
): Promise<Record<string, string>> {
  let source: HeaderSource | null = req?.headers ?? null;
  if (!source) {
    try {
      source = await nextHeaders();
    } catch (err) {
      // Let Next's own signals (dynamic usage during prerender) through.
      unstable_rethrow(err);
      source = null; // outside a request
    }
  }
  const ip = clientIpFrom(source);
  const out: Record<string, string> = {};
  if (API_KEY) out["X-API-Key"] = API_KEY;
  if (ip) out["x-client-ip"] = ip;
  return { ...out, ...extra };
}

/**
 * API key only, for fetches that run without a visitor (statically rendered
 * or revalidated pages). Calling next/headers there would make the page
 * dynamic, and there is no visitor IP to forward anyway.
 */
export function apiKeyHeaders(
  extra?: Record<string, string>,
): Record<string, string> {
  return { ...(API_KEY ? { "X-API-Key": API_KEY } : {}), ...extra };
}
