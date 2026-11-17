import { redirect } from "next/navigation";

// Tutors see learner progress on "My Courses" (same data), so this old
// address forwards there instead of showing a duplicate page.
export default function ProgressPage() {
  redirect("/tutor-area/courses");
}
