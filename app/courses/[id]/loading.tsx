import Header from "../../components/Header";
import { CourseDetailSkeleton } from "../Skeletons";

// Shown while a course page that isn't cached yet is built.
export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <CourseDetailSkeleton />
    </div>
  );
}
