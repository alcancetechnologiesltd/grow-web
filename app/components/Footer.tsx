import {
  Twitter,
  Instagram,
  Linkedin,
  Github,
  type LucideIcon,
} from "lucide-react";
import { SOCIAL_PROFILES } from "@/lib/seo";
import Link from "next/link";
import NewsletterSignup from "./NewsletterSignup";

const SOCIAL_ICONS: Record<
  (typeof SOCIAL_PROFILES)[number]["name"],
  LucideIcon
> = {
  "X (Twitter)": Twitter,
  Instagram,
  LinkedIn: Linkedin,
  GitHub: Github,
};

/** Alcance's real profiles, the same list the structured data uses. */
const socialLinks = SOCIAL_PROFILES.map((p) => ({
  ...p,
  icon: SOCIAL_ICONS[p.name],
  color: "#B0B0B0",
}));

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

// Only links that lead somewhere real. Add a link here once its page exists.
const footerColumns: {
  title: string;
  links: { name: string; href: string }[];
}[] = [
  {
    title: "Learn",
    links: [{ name: "Courses", href: "/courses" }],
  },
  {
    title: "Company",
    links: [{ name: "About Alcance", href: "https://alcance.ng" }],
  },
  {
    title: "Support",
    links: [{ name: "Help & Support", href: `mailto:${SUPPORT_EMAIL}` }],
  },
  {
    title: "Legal",
    links: [
      { name: "Terms of Service", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export default function Footer() {
  /**
   * `Footer` — site footer with navigation links and social icons.
   * Presentational component; do not include network calls here.
   *
   * @returns {JSX.Element} The site footer.
   */
  return (
    <footer className="bg-gray-900" style={{ color: "#B0B0B0" }}>
      <div className="mx-auto max-w-335 px-6 py-12">
        {/* Top Section */}
        <nav aria-label="Footer navigation">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-4 text-sm font-bold text-white">
                  {column.title}
                </h3>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-sm hover:text-white focus:outline-none focus:text-white focus:underline"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <NewsletterSignup />

        {/* Bottom Section */}
        <div className="mt-12 border-t border-gray-800 pt-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            {/* Logo and Tagline */}
            <div className="flex flex-col gap-2">
              <Link
                href="/"
                className="text-2xl font-bold text-white focus:outline-none focus:underline"
              >
                Grow with AlcanceNG
              </Link>
              <p className="text-sm" style={{ color: "#B0B0B0" }}>
                Skills for the AI Generation
              </p>
              <p className="text-xs" style={{ color: "#999999" }}>
                Powered by Alcance Technologies Ltd
              </p>
            </div>

            {/* Social Media Links */}
            <div
              className="flex items-center gap-4"
              role="navigation"
              aria-label="Social media links"
            >
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded p-2 transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-900"
                  style={{ color: social.color }}
                  aria-label={`Follow us on ${social.name}`}
                >
                  <social.icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-sm" style={{ color: "#999999" }}>
          © {new Date().getFullYear()} Alcance Technologies Ltd. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
