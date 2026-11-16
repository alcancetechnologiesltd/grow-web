/**
 * Minimal client-side HTML sanitizer for lesson content: drops scripts and
 * embeds, event-handler attributes and javascript: URLs. Browser only.
 */
const BLOCKED = "script,style,iframe,object,embed,link,meta,base,form";

export function sanitizeHtml(input: string): string {
  if (typeof window === "undefined") return "";
  const doc = new DOMParser().parseFromString(input, "text/html");
  doc.querySelectorAll(BLOCKED).forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith("on")) el.removeAttribute(attr.name);
      else if (
        (name === "href" || name === "src" || name === "xlink:href") &&
        (value.startsWith("javascript:") || value.startsWith("data:text/html"))
      ) {
        el.removeAttribute(attr.name);
      }
    }
    if (el.tagName === "A") {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });
  return doc.body.innerHTML;
}
