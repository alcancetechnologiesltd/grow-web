/**
 * Image helpers. Course covers live on Cloudinary at full size (1280×720 PNG,
 * often 0.5–3 MB). Cards show them a few hundred pixels wide, so ask
 * Cloudinary for a resized, modern-format copy instead.
 */

/**
 * Returns `url` resized to `width` px (16:9 crop, auto format and quality)
 * when it is a public Cloudinary upload URL; any other URL comes back as is.
 * Signed (`/authenticated/`) URLs are left alone because their signature
 * covers the transformation.
 */
export function coverUrl(
  url: string | null | undefined,
  width = 640,
): string | undefined {
  if (!url) return undefined;
  const marker = "/image/upload/";
  const i = url.indexOf(marker);
  if (!url.includes("res.cloudinary.com") || i < 0) return url;
  const rest = url.slice(i + marker.length);
  // Drop an existing transformation segment (e.g. f_auto,q_auto,w_1280/).
  const parts = rest.split("/");
  const isTransform = (seg: string) => /^[a-z]{1,3}_[^/]+$/.test(seg) && seg.includes("_") && !/^v\d+$/.test(seg);
  while (parts.length > 1 && isTransform(parts[0]) && parts[0].split(",").every((p) => /^[a-z]{1,3}_/.test(p))) {
    parts.shift();
  }
  const t = `f_auto,q_auto,c_fill,ar_16:9,w_${width}`;
  return `${url.slice(0, i + marker.length)}${t}/${parts.join("/")}`;
}
