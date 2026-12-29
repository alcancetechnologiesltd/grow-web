"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { trackEvent } from "../analytics/eventTracking";
import {
  getPostAuthRedirect,
  clearEnrollmentIntent,
} from "../../lib/enrollment-intent";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

/** False when Google sign-in isn't configured: the button renders nothing. */
export const GOOGLE_SIGN_IN_ENABLED = Boolean(CLIENT_ID);
const GSI_SRC = "https://accounts.google.com/gsi/client";

type GsiCredential = { credential?: string };
type Gsi = {
  accounts: {
    id: {
      initialize: (opts: Record<string, unknown>) => void;
      renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
    };
  };
};
declare global {
  interface Window {
    google?: Gsi;
  }
}

let gsiLoading: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gsiLoading) {
    gsiLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = GSI_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        gsiLoading = null;
        reject(new Error("Could not load Google sign-in"));
      };
      document.head.appendChild(s);
    });
  }
  return gsiLoading;
}

/**
 * "Continue with Google". Signs in an existing user, or creates the account on
 * first use, then goes where the user was heading (same as password login).
 */
export default function GoogleSignInButton({
  text = "continue_with",
  onSignedIn,
}: {
  text?: "continue_with" | "signin_with" | "signup_with";
  /** Runs after sign-in, before the redirect (e.g. close a modal). */
  onSignedIn?: () => void;
}) {
  const auth = useAuth();
  const router = useRouter();
  const holder = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Latest values for the callback Google holds on to.
  const latest = useRef({ auth, router, onSignedIn });
  latest.current = { auth, router, onSignedIn };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    const onCredential = async ({ credential }: GsiCredential) => {
      if (!credential) return;
      setBusy(true);
      setError("");
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.user) {
          const msg = json?.message || json?.error || "Google sign-in failed";
          throw new Error(Array.isArray(msg) ? msg.join(", ") : msg);
        }
        const { auth, router, onSignedIn } = latest.current;
        auth.login(json.user);
        try {
          trackEvent(json.isNewUser ? "signup_success" : "login_success", {
            method: "google",
          });
        } catch {}
        onSignedIn?.();
        const to = getPostAuthRedirect();
        clearEnrollmentIntent();
        setTimeout(() => {
          if (/^https?:\/\//.test(to)) window.location.assign(to);
          else router.replace(to);
        }, 100);
      } catch (err) {
        setError((err as Error).message);
        setBusy(false);
      }
    };

    loadGsi()
      .then(() => {
        if (cancelled || !holder.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: onCredential,
          ux_mode: "popup",
        });
        window.google.accounts.id.renderButton(holder.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "rectangular",
          logo_alignment: "center",
          width: Math.min(holder.current.offsetWidth || 400, 400),
        });
      })
      .catch((err) => !cancelled && setError((err as Error).message));
    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!CLIENT_ID) return null;

  return (
    <div>
      <div
        ref={holder}
        className={`flex min-h-[44px] w-full justify-center ${busy ? "pointer-events-none opacity-50" : ""}`}
        aria-busy={busy}
      />
      {busy && (
        <p className="mt-2 text-center text-sm text-gray-600">Signing you in…</p>
      )}
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 p-2 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
