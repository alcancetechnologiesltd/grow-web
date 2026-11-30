import type { Metadata } from "next";
import type React from "react";
import { notFound } from "next/navigation";
import { Dancing_Script, Fraunces } from "next/font/google";
import { CheckCircle2, XCircle } from "lucide-react";
import QRCode from "qrcode";
import Image from "next/image";
import { COMPANY_LEAD, COURSE_COORDINATOR, isInHouseCourse } from "@/lib/certificate-signatories";
import { apiKeyHeaders } from "@/lib/backend";
import { SITE_NAME } from "@/lib/seo";
import CertificateArt from "./CertificateArt";
import PrintButton from "./PrintButton";

const signature = Dancing_Script({ subsets: ["latin"], weight: "600", display: "swap" });
/** The learner's name: a modern serif against the Geist used everywhere else. */
const display = Fraunces({ subsets: ["latin"], weight: ["600"], display: "swap" });

/** Small tracked capitals for the connecting phrases. */
const LABEL = "text-[length:calc(13*var(--u))] font-semibold uppercase tracking-[0.22em] text-gray-500";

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

  const verifyUrl = `https://grow.alcance.ng/certificates/${c.serial}`;
  // Black on white with a quiet zone, so phones scan it on screen and in print.
  const qr = await QRCode.toString(verifyUrl, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  const signers = [
    isInHouseCourse(c.tutor) ? COURSE_COORDINATOR : { name: c.tutor!, title: "Course Tutor", staff: false },
    COMPANY_LEAD,
  ].map((s) => ({ staff: true, ...s }));

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 print:bg-white print:p-0">
      {/* One A4 landscape sheet, unscaled, with nothing else on it. */}
      <style>{`
        @page { size: A4 landscape; margin: 0; }
      `}</style>
      <div className="mx-auto max-w-5xl print:max-w-none">
        <div
          role="status"
          className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm print:hidden ${
            c.valid ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
          }`}
        >
          {c.valid ? <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> : <XCircle className="h-5 w-5 shrink-0" aria-hidden />}
          {c.valid
            ? `Valid certificate, issued by Grow with AlcanceNG on ${date(c.issuedAt)}.`
            : "This certificate has been revoked and is no longer valid."}
        </div>

        {/* Laid out on an A4 landscape page (1123 × 794 at 96 dpi) and scaled with
            the box like an image: --u is 1px at full size. No script needed. */}
        <div
          className="relative w-full overflow-hidden rounded-md bg-white shadow-lg [container-type:inline-size] print:rounded-none print:shadow-none"
          style={{ aspectRatio: "1123 / 794" }}
        >
          <article
            className="absolute inset-0 bg-white text-left"
            style={{ "--u": "calc(100cqw / 1123)", printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" } as React.CSSProperties}
          >
            <CertificateArt year={c.issuedAt ? String(new Date(c.issuedAt).getFullYear()) : ""} />
            <div className="relative flex h-full flex-col px-[calc(96*var(--u))] py-[calc(68*var(--u))]">
              <div className="flex items-center gap-[calc(14*var(--u))]">
                <Image src="/images/icons/alcance-in.png" alt="Alcance Technologies logo" width={120} height={40} className="h-[calc(46*var(--u))] w-auto" />
                <div className="leading-none">
                  <p className="text-[length:calc(28*var(--u))] font-bold text-[#D84315]">Grow</p>
                  <p className="mt-[calc(3*var(--u))] text-[length:calc(15*var(--u))] text-[#666666]">with AlcanceNG</p>
                </div>
              </div>

              <h1 className="mt-[calc(44*var(--u))] text-[length:calc(44*var(--u))] font-extrabold leading-none tracking-[-0.025em] text-gray-900">
                Certificate of Completion
              </h1>
              <div className="mt-[calc(18*var(--u))] h-[calc(5*var(--u))] w-[calc(80*var(--u))] rounded bg-gradient-to-r from-[#FF8A50] to-[#BF360C]" aria-hidden />

              <p className={`mt-[calc(36*var(--u))] ${LABEL}`}>This certifies that</p>
              <p className={`${display.className} mt-[calc(10*var(--u))] text-[length:calc(56*var(--u))] font-semibold leading-[1.05] tracking-[-0.01em] text-gray-900`}>{c.name ?? "A Grow learner"}</p>
              <p className={`mt-[calc(24*var(--u))] ${LABEL}`}>Has successfully completed the course</p>
              <p className="mt-[calc(8*var(--u))] text-[length:calc(28*var(--u))] font-bold leading-snug tracking-[-0.015em] text-gray-900">{c.course}</p>
              <p className="mt-[calc(10*var(--u))] text-[length:calc(16*var(--u))] text-gray-600">
                Issued on <span className="font-medium text-gray-900">{date(c.issuedAt)}</span>
              </p>

              <div className="mt-auto flex items-end justify-between gap-[calc(40*var(--u))] text-[length:calc(15*var(--u))] text-gray-600">
                <div className="flex gap-[calc(56*var(--u))]">
                  {signers.map((s) => (
                    <div key={s.title} className="w-[calc(240*var(--u))]">
                      <p className={`${signature.className} h-[calc(46*var(--u))] truncate text-[length:calc(34*var(--u))] leading-[calc(46*var(--u))] text-gray-900`}>{s.name}</p>
                      <div className="mt-[calc(4*var(--u))] border-t border-gray-400" aria-hidden />
                      <div className="mt-[calc(8*var(--u))] min-h-[calc(62*var(--u))]">
                        {s.name && <p className="font-semibold text-gray-900">{s.name}</p>}
                        <p>{s.title}</p>
                        {s.staff && <p className="mt-[calc(2*var(--u))] text-[length:calc(11*var(--u))] font-medium uppercase tracking-[0.14em] text-gray-500">Alcance Technologies Ltd</p>}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col items-end text-right">
                  <div
                    className="h-[calc(108*var(--u))] w-[calc(108*var(--u))] [&>svg]:h-full [&>svg]:w-full"
                    role="img"
                    aria-label={`QR code linking to ${verifyUrl}`}
                    dangerouslySetInnerHTML={{ __html: qr }}
                  />
                  <p className="mt-[calc(8*var(--u))] font-mono text-[length:calc(15*var(--u))] font-semibold tracking-[0.08em] text-gray-900">{c.serial}</p>
                  <p className="text-[length:calc(13*var(--u))]">Scan or visit grow.alcance.ng/certificates</p>
                </div>
              </div>
            </div>
          </article>
        </div>

        {c.valid && (
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <PrintButton />
            <a
              href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(c.course)}&organizationName=${encodeURIComponent("Alcance Technologies Ltd")}&issueYear=${c.issuedAt ? new Date(c.issuedAt).getFullYear() : ""}&issueMonth=${c.issuedAt ? new Date(c.issuedAt).getMonth() + 1 : ""}&certId=${encodeURIComponent(c.serial)}&certUrl=${encodeURIComponent(verifyUrl)}`}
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
