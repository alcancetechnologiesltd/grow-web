import { redirect } from "next/navigation";

// Courses are managed in the admin area's course editor.
export default function SuCoursesPage() {
  redirect("/admin-area/courses");
}
