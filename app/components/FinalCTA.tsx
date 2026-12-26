"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Rocket, Users } from "lucide-react";
import { LMS_URL } from "../../lib/lms";
import { BRAND } from "../../lib/share-progress";

const noopSubscribe = () => () => {};

/**
 * `FinalCTA` — final call to action before footer
 * Encourages users to take action
 *
 * @returns {JSX.Element} The final CTA section
 */
export default function FinalCTA() {
  const auth = useAuth();
  // Only show the signed-in link after hydration, so server HTML matches.
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const signedIn = hydrated && auth.signedIn;

  return (
    <section
      className="py-20"
      style={{
        background: "linear-gradient(to bottom right, #D84315, #BF360C)",
      }}
    >
      <div className="mx-auto max-w-335 px-6">
        <div className="text-center text-white">
          <h2 className="mb-4 text-3xl font-bold lg:text-4xl">
            The Future of Work Is AI-Driven. Be Ready.
          </h2>
          <p className="mx-auto mb-10 max-w-3xl text-lg lg:text-xl">
            Start building practical AI skills today and position yourself for
            opportunities anywhere in the world.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={signedIn ? LMS_URL : "/courses"}
              data-ga-event="finalcta_start_learning"
              data-ga-label={
                signedIn
                  ? "Go to my courses - Final CTA"
                  : "Browse courses - Final CTA"
              }
              className="inline-flex items-center gap-2 rounded bg-white px-8 py-4 text-base font-medium transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2"
              style={{ color: "#D84315" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#FFF3E0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "white";
              }}
            >
              <Rocket className="h-5 w-5" aria-hidden="true" />
              {signedIn ? "Go to my courses" : "Browse courses"}
            </a>
            <a
              href={BRAND.links.x}
              target="_blank"
              rel="noopener noreferrer"
              data-ga-event="finalcta_join_community"
              data-ga-label="Join the AlcanceNG Community"
              className="inline-flex items-center gap-2 rounded border-2 border-white px-8 py-4 text-base font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <Users className="h-5 w-5" aria-hidden="true" />
              Join the AlcanceNG Community
              <span className="sr-only"> on X (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
