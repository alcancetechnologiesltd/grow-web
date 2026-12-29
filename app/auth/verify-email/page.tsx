import React, { Suspense } from "react";
import VerifyEmailClient from "./VerifyEmailClient";

export default function Page() {
  return (
    <div className="min-h-screen flex items-start justify-center pt-8 sm:items-center p-4">
      <div className="w-full max-w-md">
        <Suspense fallback={<div />}>
          <VerifyEmailClient />
        </Suspense>
      </div>
    </div>
  );
}
