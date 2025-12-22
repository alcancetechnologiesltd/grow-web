import React, { Suspense } from "react";
import VerifyEmailClient from "./VerifyEmailClient";

export default function Page() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Suspense fallback={<div />}>
          <VerifyEmailClient />
        </Suspense>
      </div>
    </div>
  );
}
