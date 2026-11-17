"use client";

import { ReactNode } from "react";

interface AppGateProps {
  children: ReactNode;
  /** Unused; kept so existing callers still type-check. */
  loadingMessage?: string;
}

/**
 * Renders the page straight away. It used to show a full-screen spinner
 * until a client-side "initialization" finished, which threw away the
 * server-rendered HTML; session-dependent redirects now run in
 * AppInitializationProvider after render, and pages that need a session are
 * gated on the server (proxy.ts, area layouts).
 */
export default function AppGate({ children }: AppGateProps) {
  return <>{children}</>;
}
