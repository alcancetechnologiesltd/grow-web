"use client";

import { createContext, useContext, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

export type VerifiedUser = {
  id: string;
  role: string;
  name?: string | null;
  email?: string | null;
};

const VerifiedUserContext = createContext<VerifiedUser | null>(null);

/** The user as verified by the server for this page (null if unknown). */
export const useVerifiedUser = () => useContext(VerifiedUserContext);

/**
 * Hands the server-verified user to the client: guards use its role instead
 * of whatever is cached in the browser, and the cached profile is refreshed
 * when it is stale (e.g. after a role change).
 */
export default function VerifiedSession({
  user,
  children,
}: {
  user: VerifiedUser | null;
  children: React.ReactNode;
}) {
  const auth = useAuth();

  useEffect(() => {
    if (!user || !auth.token) return;
    const cached = auth.user as Partial<VerifiedUser> | null;
    if (!cached || cached.id !== user.id || cached.role !== user.role) {
      auth.login(auth.token, { ...(cached ?? {}), ...user });
    }
    // auth.login identity changes every render; keying on the values is enough
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, auth.token, auth.user]);

  return (
    <VerifiedUserContext.Provider value={user}>
      {children}
    </VerifiedUserContext.Provider>
  );
}
