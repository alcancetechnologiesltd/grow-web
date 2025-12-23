/**
 * Example: Admin-only API endpoint
 * This endpoint demonstrates how to use the RBAC middleware for server-side protection
 * Only ADMIN and SUPERADMIN roles can access this endpoint
 */

import { NextRequest, NextResponse } from "next/server";
import { withRoles } from "@/lib/api-auth";

/**
 * GET /api/admin/stats
 * Returns admin statistics - protected by role-based access control
 */
export const GET = withRoles(
  ["ADMIN", "SUPERADMIN"],
  async (request: NextRequest, { user, token }) => {
    // At this point, user is guaranteed to be authenticated
    // and have either ADMIN or SUPERADMIN role

    try {
      // Example: Return mock statistics
      // In a real implementation, you would fetch this from your backend API
      const stats = {
        totalUsers: 150,
        totalCourses: 45,
        activeTutors: 12,
        adminUser: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        timestamp: new Date().toISOString(),
      };

      return NextResponse.json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      console.error("Error fetching admin stats:", error);
      return NextResponse.json(
        { error: "Failed to fetch statistics" },
        { status: 500 }
      );
    }
  }
);

/**
 * POST /api/admin/stats
 * Update admin settings - protected by role-based access control
 */
export const POST = withRoles(
  ["SUPERADMIN"],
  async (request: NextRequest, { user, token }) => {
    // Only SUPERADMIN can access this endpoint

    try {
      const body = await request.json();

      // Example: Validate and process settings
      // In a real implementation, you would forward this to your backend API

      return NextResponse.json({
        success: true,
        message: "Settings updated successfully",
        updatedBy: user.email,
      });
    } catch (error: any) {
      console.error("Error updating settings:", error);
      return NextResponse.json(
        { error: "Failed to update settings" },
        { status: 500 }
      );
    }
  }
);
