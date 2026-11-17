import Link from "next/link";
import { Award } from "lucide-react";

export default function CertificatesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Certificates</h1>
        <p className="text-gray-600">Proof of the courses you finish.</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
          <Award className="h-7 w-7 text-[#D84315]" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">
          Certificates are coming soon
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
          When you finish a course, you&apos;ll get a certificate for it.
          Your certificates will appear here to download and share.
        </p>
        <Link
          href="/member-area/users-courses"
          className="mt-6 inline-block rounded-lg bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
        >
          Continue my courses
        </Link>
      </div>
    </div>
  );
}
