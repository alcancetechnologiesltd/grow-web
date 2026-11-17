import { redirect } from "next/navigation";
import { lmsCourseUrl } from "../../../../../lib/lms";

/** Courses are learned on the LMS (lms.alcance.ng); old hub links go there. */
export default async function LegacyLearningPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(lmsCourseUrl(id));
}
