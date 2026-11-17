import { redirect } from "next/navigation";
import { getSession } from "../../lib/server-session";
import { getDefaultRouteForRole } from "../../lib/rbac";

/**
 * Where sign-in lands by default: sends each user to their own area based on
 * their role as stored on the server (super admin → /su-area, admin →
 * /admin-area, tutor → /tutor-area, learner → /member-area).
 */
export default async function DashboardRedirect() {
  const session = await getSession();
  if (session.status === "signed-out") redirect("/auth/login");
  if (session.status === "unavailable") redirect("/member-area");
  redirect(getDefaultRouteForRole(session.user.role));
}
