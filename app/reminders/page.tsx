import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "../components/Header";
import RemindersClient from "./RemindersClient";

export const metadata: Metadata = {
  title: "Course reminders",
  robots: { index: false, follow: false },
};

export default function RemindersPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-12 sm:py-16">
        <Suspense>
          <RemindersClient />
        </Suspense>
      </main>
    </div>
  );
}
