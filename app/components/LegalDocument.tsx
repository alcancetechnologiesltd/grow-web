import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

type LegalDocumentProps = {
  title: string;
  summary: string;
  lastUpdated: string;
  sections: LegalSection[];
};

const supportEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

/** Body paragraph used across the legal documents. */
export function P({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 text-[15px] leading-7 text-slate-600">{children}</p>
  );
}

/** Bulleted list used across the legal documents. */
export function List({ children }: { children: ReactNode }) {
  return (
    <ul className="mb-5 list-disc space-y-2 pl-6 text-[15px] leading-7 text-slate-600 marker:text-[#D84315]">
      {children}
    </ul>
  );
}

/** Highlights a point that needs particular attention from the reader. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 rounded-lg border border-[#FFE0D8] bg-[#FFF6F4] px-4 py-3 text-sm leading-6 text-slate-700">
      {children}
    </div>
  );
}

export default function LegalDocument({
  title,
  summary,
  lastUpdated,
  sections,
}: LegalDocumentProps) {
  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-white via-slate-50 to-white text-slate-900">
      <Header />

      <main className="grow w-full max-w-6xl mx-auto px-6 py-12 sm:py-16 lg:px-8">
        <header className="mb-10 border-b border-slate-200 pb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D84315]">
            Legal
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
            {summary}
          </p>
          <p className="mt-5 text-sm text-slate-500">
            Last updated: {lastUpdated}
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <article>
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="mb-11 scroll-mt-24"
              >
                <h2 className="mb-4 text-xl font-semibold text-slate-900 sm:text-2xl">
                  <span className="mr-2 text-[#D84315]">{index + 1}.</span>
                  {section.title}
                </h2>
                {section.content}
              </section>
            ))}
          </article>

          <aside
            aria-label="On this page"
            className="lg:sticky lg:top-8 lg:self-start"
          >
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                On this page
              </h2>
              <nav aria-label="Document contents">
                <ol className="space-y-2 text-sm text-slate-600">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="hover:text-[#D84315] hover:underline"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-500">
                Questions?{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-medium text-[#D84315] hover:underline"
                >
                  {supportEmail}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
