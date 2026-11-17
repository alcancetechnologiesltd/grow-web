import { backendHeaders } from "@/lib/backend";
/**
 * Example: Tutor-accessible API endpoint
 * This endpoint demonstrates how to use the RBAC middleware for tutor-level protection
 * TUTOR, ADMIN, and SUPERADMIN roles can access this endpoint
 */

import { NextRequest, NextResponse } from "next/server";
import { withRoles } from "@/lib/api-auth";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * GET /api/tutor/courses
 * Returns courses managed by the tutor
 */
export const GET = withRoles(
  ["TUTOR", "ADMIN", "SUPERADMIN"],
  async (request: NextRequest, { user, token }) => {
    // User is authenticated and has tutor-level access or higher

    if (!API_KEY) {
      return NextResponse.json(
        { error: "Server misconfiguration: API_KEY missing" },
        { status: 500 }
      );
    }

    try {
      // Forward request to backend API with user context
      const response = await fetch(
        `${API_BASE}/api/v1/courses/tutor/${user.id}`,
        {
          method: "GET",
          headers: {
            ...(await backendHeaders(request)),
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      return NextResponse.json(data, { status: response.status });
    } catch (error: any) {
      console.error("Error fetching tutor courses:", error);
      return NextResponse.json(
        { error: "Failed to fetch courses" },
        { status: 502 }
      );
    }
  }
);

/**
 * POST /api/tutor/courses
 * Create a new course (tutor and above only)
 */
export const POST = withRoles(
  ["TUTOR", "ADMIN", "SUPERADMIN"],
  async (request: NextRequest, { user, token }) => {
    if (!API_KEY) {
      return NextResponse.json(
        { error: "Server misconfiguration: API_KEY missing" },
        { status: 500 }
      );
    }

    try {
      const body = await request.json();

      // Add tutor ID to the course data
      const courseData = {
        ...body,
        tutorId: user.id,
        createdBy: user.email,
      };

      // Forward request to backend API
      const response = await fetch(`${API_BASE}/api/v1/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(await backendHeaders(request)),
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(courseData),
      });

      const data = await response.json();

      return NextResponse.json(data, { status: response.status });
    } catch (error: any) {
      console.error("Error creating course:", error);
      return NextResponse.json(
        { error: "Failed to create course" },
        { status: 502 }
      );
    }
  }
);
