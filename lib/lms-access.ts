const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export type LmsAccess = "allowed" | "no-membership" | "signed-out" | "unknown";

/**
 * Whether the signed-in user may open the LMS: an active (paid) membership,
 * or a staff role. Asked of grow-be on every LMS page load.
 */
export async function checkLmsAccess(token: string | undefined): Promise<LmsAccess> {
  if (!token) return "signed-out";
  if (!API_KEY) return "unknown";
  try {
    const res = await fetch(`${API_BASE}/api/v1/membership/me`, {
      headers: { "X-API-Key": API_KEY, Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401) return "signed-out";
    if (!res.ok) return "unknown";
    const data = (await res.json()) as { hasAccess?: boolean };
    return data.hasAccess === true ? "allowed" : "no-membership";
  } catch {
    return "unknown";
  }
}
