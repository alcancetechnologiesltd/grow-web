import { backendHeaders } from "@/lib/backend";
import { NextRequest, NextResponse } from "next/server";
import { withRoles } from "@/lib/api-auth";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * GET /api/admin/stats — live platform overview (same data as the admin
 * dashboard), for ADMIN and SUPERADMIN. grow-be checks the role again.
 */
export const GET = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request: NextRequest, { token }) => {
    if (!API_KEY) {
      return NextResponse.json(
        { error: "Server misconfiguration: API_KEY missing" },
        { status: 500 },
      );
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/overview`, {
        headers: { ...(await backendHeaders(request)), Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return NextResponse.json(data, { status: res.status });
      return NextResponse.json({ success: true, data });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      return NextResponse.json(
        { success: false, error: "Failed to fetch statistics" },
        { status: 502 },
      );
    }
  },
);
