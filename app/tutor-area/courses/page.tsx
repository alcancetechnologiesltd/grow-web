import CourseStatsPage from "../../components/staff/CourseStatsPage";

export default function MyCourses() {
  return (
    <CourseStatsPage
      title="Your courses"
      intro="Courses you are set as the tutor on. Ask an admin to change course content."
      canEdit={false}
    />
  );
}
