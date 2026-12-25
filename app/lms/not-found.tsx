import Link from "next/link";
import { headers } from "next/headers";
import { HUB_URL } from "@/lib/lms";

/** 404 inside the learning site: links back to the LMS home and the hub. */
export default async function LmsNotFound() {
  const host = ((await headers()).get("host") || "").toLowerCase();
  const home = host.startsWith("lms.") ? "/" : "/lms";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-[#D84315]">
        Page not found
      </p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-4 text-gray-600">
        The link may be old or mistyped. Your courses are on your learning
        home.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href={home}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#D84315] px-5 py-2 font-semibold text-white hover:bg-[#BF360C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D84315]"
        >
          Go to my learning
        </Link>
        <a
          href={`${HUB_URL}/courses`}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-5 py-2 font-semibold text-gray-800 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D84315]"
        >
          Browse courses
        </a>
      </div>
    </div>
  );
}
