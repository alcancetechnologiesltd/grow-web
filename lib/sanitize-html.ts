import DOMPurify from "dompurify";

/**
 * Client-side HTML sanitizer for lesson content, using DOMPurify. Browser
 * only (returns "" on the server; the lesson player sanitizes in an effect).
 *
 * Same policy as before, now enforced by DOMPurify rather than a hand-made
 * pass: no scripts, styles, frames, embeds, forms or document-level tags; no
 * event-handler attributes; no javascript: (or other unsafe) URLs. Links
 * open in a new tab with rel="noopener noreferrer".
 */
const FORBID_TAGS = [
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "link",
  "meta",
  "base",
  "form",
];

let hooked = false;

function setUp(): void {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  });
}

export function sanitizeHtml(input: string): string {
  if (typeof window === "undefined" || !DOMPurify.isSupported) return "";
  setUp();
  return DOMPurify.sanitize(input, {
    FORBID_TAGS,
    // target is set by the hook above; keep DOMPurify from dropping it.
    ADD_ATTR: ["target"],
  });
}
