import { notFound } from "next/navigation";

/**
 * Any learning-site path without a page of its own gets the LMS 404
 * (../not-found.tsx), with links back to the LMS home and the hub, instead of
 * the hub's 404, whose relative links 404 again on lms.alcance.ng. Common hub
 * paths (/courses, /dashboard) are redirected to the LMS home by proxy.ts.
 */
export default function LmsCatchAll() {
  notFound();
}
