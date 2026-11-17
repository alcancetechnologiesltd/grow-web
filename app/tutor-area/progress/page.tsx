import CourseStatsPage from "../../components/staff/CourseStatsPage";

export default function ProgressPage() {
  return (
    <CourseStatsPage
      title="Learner progress"
      intro="How learners are doing on the courses you teach, live."
      canEdit={false}
    />
  );
}
