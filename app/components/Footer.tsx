import { Globe } from "lucide-react";
import Link from "next/link";

const footerLinks = {
  company: [
    { name: "About us", href: "#" },
    { name: "Contact us", href: "#" },
    { name: "Careers", href: "#" },
    { name: "Blog", href: "#" },
  ],
  community: [
    { name: "Learners", href: "#" },
    { name: "Partners", href: "#" },
    { name: "Developers", href: "#" },
    { name: "Beta Testers", href: "#" },
  ],
  teaching: [
    { name: "Become an instructor", href: "#" },
    { name: "Teaching Center", href: "#" },
  ],
  support: [
    { name: "Help and Support", href: "#" },
    { name: "Trust & Safety", href: "#" },
    { name: "Terms", href: "#" },
    { name: "Privacy Policy", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-[1340px] px-6 py-12">
        {/* Top Section */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-4">
          {/* Company */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm hover:text-white">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Community</h3>
            <ul className="space-y-2">
              {footerLinks.community.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm hover:text-white">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Teaching */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">Teaching</h3>
            <ul className="space-y-2">
              {footerLinks.teaching.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm hover:text-white">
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
                  <Link href={link.href} className="text-sm hover:text-white">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 flex flex-col items-center justify-between border-t border-gray-800 pt-8 md:flex-row">
          <div className="mb-4 flex flex-col gap-2 md:mb-0">
            <Link href="/" className="text-2xl font-bold text-white">
              Grow with Alcance
            </Link>
            <p className="text-sm text-gray-400">
              Powered by Alcance Technologies Ltd
            </p>
          </div>

          <div className="flex items-center gap-6">
            <button className="flex items-center gap-2 rounded border border-gray-600 px-3 py-2 text-sm hover:bg-gray-800">
              <Globe className="h-4 w-4" />
              <span>English</span>
            </button>
          </div>
        </div>

        <div className="mt-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Alcance Technologies Ltd. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
