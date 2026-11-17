import AreaShell from "./AreaShell";
import { requireArea } from "../../lib/server-session";
import VerifiedSession from "../components/VerifiedSession";

/**
 * Checked on the server before anything renders: signed-out visitors go to
 * sign in, and users without the role for this area go to their own one.
 */
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireArea("/member-area");
  return (
    <VerifiedSession
      user={
        user
          ? {
              id: String(user.id),
              role: String(user.role),
              name: (user.name as string | null) ?? null,
              email: (user.email as string | null) ?? null,
            }
          : null
      }
    >
      <AreaShell>{children}</AreaShell>
    </VerifiedSession>
  );
}
