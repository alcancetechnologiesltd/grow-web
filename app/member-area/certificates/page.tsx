"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, ExternalLink, Loader2 } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

type Cert = { id: string; serial: string; course: string; issuedAt: string | null; url: string };

/** The learner's certificates, each with its public, printable page. */
export default function CertificatesPage() {
  const auth = useAuth();
  const [items, setItems] = useState<Cert[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.authReady || !auth.token) return;
    fetch("/api/certificates/mine", { headers: { Authorization: `Bearer ${auth.token}` }, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("We couldn't load your certificates.");
        return r.json();
      })
      .then((d) => setItems(d.items ?? []))
      .catch((e) => setError((e as Error).message));
  }, [auth?.authReady, auth?.token]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Certificates</h1>
        <p className="text-gray-600">Proof of the courses you finish. Anyone can check them with the link.</p>
      </div>

      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {!items && !error ? (
        <p className="py-8 text-center text-gray-600">
          <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
          Loading…
        </p>
      ) : items && items.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
            <Award className="h-7 w-7 text-[#D84315]" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">No certificates yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
            Finish every lesson in a course and your certificate appears here,
            ready to print, save as PDF or add to LinkedIn.
          </p>
          <Link href="/member-area/users-courses" className="mt-6 inline-block rounded-lg bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]">
            Continue my courses
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items?.map((c) => (
            <li key={c.id} className="rounded-lg bg-white p-5 shadow-sm">
              <Award className="h-6 w-6 text-[#D84315]" aria-hidden />
              <h2 className="mt-3 font-semibold text-gray-900">{c.course}</h2>
              <p className="text-sm text-gray-600">
                {c.issuedAt ? new Date(c.issuedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""} · <span className="font-mono">{c.serial}</span>
              </p>
              <a href={`/certificates/${encodeURIComponent(c.serial)}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#D84315] hover:underline">
                View, print or share <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
