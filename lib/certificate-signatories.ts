/**
 * Who signs Grow certificates. The tutor signs their own courses; courses made
 * by the AlcanceNG Team are signed by the Course Coordinator instead. The
 * company lead signs every certificate.
 *
 * Fill in the names to show them as signatures. While a name is empty the
 * certificate shows only the signature line and the position.
 */
export const COURSE_COORDINATOR = { name: "", title: "Course Coordinator" };
export const COMPANY_LEAD = { name: "Hezekiah Olushola", title: "Chief Executive Officer" };

/** Courses with no tutor, or "AlcanceNG Team", are in-house courses. */
export const isInHouseCourse = (tutor: string | null | undefined) =>
  !tutor?.trim() || /alcance/i.test(tutor);
