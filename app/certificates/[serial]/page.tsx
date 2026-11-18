import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiKeyHeaders } from "@/lib/backend";
import { SITE_NAME } from "@/lib/seo";
import PrintButton from "./PrintButton";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");

type Verified = {
  serial: string;
  valid: boolean;
  status: string;
  name: string | null;
  course: string;
  courseSlug: string;
  tutor: string | null;
  issuedAt: string | null;
  revokedAt: string | null;
};

async function getCertificate(serial: string): Promise<Verified | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/certificates/verify/${encodeURIComponent(serial)}`, {
      headers: apiKeyHeaders(),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as Verified;
  } catch {
    return null;
  }
}

type Props = { params: Promise<{ serial: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCertificate((await params).serial);
  if (!c) return { title: "Certificate not found", robots: { index: false } };
  return {
    title: `${c.name ?? "Learner"}: ${c.course} certificate`,
    description: `${c.name ?? "This learner"} completed ${c.course} on ${SITE_NAME}. Certificate ${c.serial}.`,
    robots: { index: false, follow: false },
  };
}

const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

/**
 * A certificate anyone can check (and the learner can print or save as PDF).
 * The number comes from the email or the learner's certificates page.
 */
export default async function CertificatePage({ params }: Props) {
  const c = await getCertificate((await params).serial);
  if (!c) notFound();

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl">
        <div
          role="status"
          className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm print:hidden ${
            c.valid ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
          }`}
        >
          {c.valid ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <XCircle className="h-5 w-5" aria-hidden />}
          {c.valid
            ? `Valid certificate, issued by Grow with AlcanceNG on ${date(c.issuedAt)}.`
            : "This certificate has been revoked and is no longer valid."}
        </div>

        <article className="relative overflow-hidden rounded-xl border-8 border-white bg-white shadow-lg print:rounded-none print:border-0 print:shadow-none">
          <div className="absolute inset-0 border-[3px] border-[#D84315]/80 m-3 rounded-lg pointer-events-none" aria-hidden />
          <div className="px-8 py-12 text-center sm:px-16 sm:py-16">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#D84315]">Grow with AlcanceNG</p>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Certificate of Completion</h1>
            <p className="mt-8 text-gray-600">This certifies that</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">{c.name ?? "A Grow learner"}</p>
            <p className="mt-6 text-gray-600">has successfully completed the course</p>
            <p className="mt-2 text-xl font-semibold text-gray-900 sm:text-2xl">{c.course}</p>
            <div className="mt-12 grid gap-6 text-sm text-gray-600 sm:grid-cols-3">
              <div>
                <p className="font-semibold text-gray-900">{date(c.issuedAt)}</p>
                <p>Date issued</p>
              </div>
              <div>
                <p className="font-mono font-semibold text-gray-900">{c.serial}</p>
                <p>Certificate number</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{c.tutor || "Alcance Technologies Ltd"}</p>
                <p>{c.tutor ? "Course tutor" : "Issued by"}</p>
              </div>
            </div>
            <p className="mt-10 text-xs text-gray-500">
              Verify at grow.alcance.ng/certificates/{c.serial}
            </p>
          </div>
        </article>

        {c.valid && (
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <PrintButton />
            <a
              href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(c.course)}&organizationName=${encodeURIComponent("Alcance Technologies Ltd")}&issueYear=${c.issuedAt ? new Date(c.issuedAt).getFullYear() : ""}&issueMonth=${c.issuedAt ? new Date(c.issuedAt).getMonth() + 1 : ""}&certId=${encodeURIComponent(c.serial)}&certUrl=${encodeURIComponent(`https://grow.alcance.ng/certificates/${c.serial}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              Add to LinkedIn
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
