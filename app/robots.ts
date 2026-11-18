import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * grow.alcance.ng/robots.txt. Signed-in areas, checkout and the API are not
 * for search. (lms.alcance.ng gets its own "disallow everything" file from
 * the proxy.)
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard",
          "/member-area",
          "/tutor-area",
          "/admin-area",
          "/su-area",
          "/courses/checkout",
          "/checkout/",
          "/lms",
          "/unauthorized",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
