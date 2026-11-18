import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "../../components/Header";
import ConfirmClient from "./ConfirmClient";

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
};

export default function ConfirmSubscriptionPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-12 sm:py-16">
        <Suspense>
          <ConfirmClient />
        </Suspense>
      </main>
    </div>
  );
}
