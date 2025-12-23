import {
  Globe,
  Twitter,
  Instagram,
  Facebook,
  Linkedin,
  Github,
} from "lucide-react";
import Link from "next/link";

const socialLinks = [
  {
    name: "X (Twitter)",
    icon: Twitter,
    href: "https://twitter.com/alcanceNG",
    color: "#B0B0B0",
  },
  {
    name: "Instagram",
    icon: Instagram,
    href: "https://instagram.com/alcanceNG",
    color: "#B0B0B0",
  },
  {
    name: "Facebook",
    icon: Facebook,
    href: "https://facebook.com/alcanceNG",
    color: "#B0B0B0",
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    href: "https://linkedin.com/company/alcanceNG",
    color: "#B0B0B0",
  },
  {
    name: "GitHub",
    icon: Github,
    href: "https://github.com/alcancetechnologiesltd",
    color: "#B0B0B0",
  },
];

const footerLinks = {
  company: [
    { name: "About Us", href: "#" },
    { name: "Careers", href: "#" },
    { name: "Blog", href: "#" },
    { name: "Community", href: "#" },
  ],
  learn: [
    { name: "AI Skill Paths", href: "/paths" },
    { name: "Courses", href: "#" },
    { name: "Certifications", href: "#" },
  ],
  teach: [
    { name: "Become an Instructor", href: "#" },
    { name: "Teaching Center", href: "#" },
  ],
  support: [
    { name: "Help & Support", href: "#" },
    { name: "Trust & Safety", href: "#" },
    { name: "Terms", href: "#" },
    { name: "Privacy Policy", href: "#" },
  ],
};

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
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-4">
            {/* Company */}
            <div>
              <h3 className="mb-4 text-sm font-bold text-white">Company</h3>
              <ul className="space-y-2">
                {footerLinks.company.map((link) => (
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

            {/* Learn */}
            <div>
              <h3 className="mb-4 text-sm font-bold text-white">Learn</h3>
              <ul className="space-y-2">
                {footerLinks.learn.map((link) => (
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

            {/* Teach */}
            <div>
              <h3 className="mb-4 text-sm font-bold text-white">Teach</h3>
              <ul className="space-y-2">
                {footerLinks.teach.map((link) => (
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

            {/* Support */}
            <div>
              <h3 className="mb-4 text-sm font-bold text-white">Support</h3>
              <ul className="space-y-2">
                {footerLinks.support.map((link) => (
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
          </div>
        </nav>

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

            {/* Language Selector */}
            <div className="flex items-center gap-6">
              <button
                type="button"
                className="flex items-center gap-2 rounded border border-gray-600 px-3 py-2 text-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-900"
                aria-label="Change language"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>English</span>
              </button>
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
