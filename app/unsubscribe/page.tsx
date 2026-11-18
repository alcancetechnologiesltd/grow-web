import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "../components/Header";
import UnsubscribeClient from "./UnsubscribeClient";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};

export default function UnsubscribePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-12 sm:py-16">
        <Suspense>
          <UnsubscribeClient />
        </Suspense>
      </main>
    </div>
  );
}
