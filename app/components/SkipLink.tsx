"use client";

/**
 * "Skip to main content": the first thing a keyboard user reaches. Jumps to
 * the page's <main> when it has one (most pages and the dashboard shells),
 * past the header; otherwise to the #main-content wrapper in the root layout.
 */
export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="skip-link"
      onClick={(e) => {
        const target =
          document.querySelector<HTMLElement>("#main-content main") ??
          document.getElementById("main-content");
        if (!target) return;
        e.preventDefault();
        if (!target.hasAttribute("tabindex"))
          target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }}
    >
      Skip to main content
    </a>
  );
}
