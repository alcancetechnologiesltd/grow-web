# Accessibility & WCAG AA Guidance

This document provides practical accessibility guidance for the `grow-web` project, focused on meeting WCAG 2.1/2.2 AA standards, improving semantics for accessibility, and applying SEO-driven features that also benefit users with disabilities.

## Goals

- Provide a clear checklist to reach **WCAG AA** compliance for new and existing pages.
- Encourage semantic markup and microdata that improves SEO and accessibility.
- Recommend testing tools and CI integration for ongoing compliance.

## WCAG AA — Key Principles

- Perceivable: Information and user interface components must be presentable to users in ways they can perceive (text alternatives, captions, sufficient contrast).
- Operable: Interface components and navigation must be operable via keyboard and offer sufficient time and clear focus states.
- Understandable: Text should be readable and predictable; forms should have labels and helpful error messages.
- Robust: Content must be robust enough to be interpreted reliably by assistive technologies (use semantic HTML and ARIA only when necessary).

## Quick WCAG AA Checklist (Actionable)

- **Headings & Document Structure:** Use a single `h1` per page, meaningful heading order (`h1` → `h2` → ...). Don't skip levels.
- **Semantic Landmarks:** Use `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>` and landmark `role` attributes where appropriate.
- **Alt Text:** Provide descriptive `alt` for informative images; decorative images should have empty `alt=""`.
- **Color Contrast:** Ensure text has at least 4.5:1 contrast (normal text) and 3:1 for large text. Verify UI controls and focus outlines.
- **Keyboard Accessibility:** All functionality is operable via keyboard (tab, enter, space). Ensure visible focus states and logical tab order.
- **Forms & Labels:** Every input has an associated `<label>` or `aria-label`. Group related controls with `<fieldset>` and `<legend>`.
- **Error Handling:** Provide clear error messages, associate them programmatically with inputs (`aria-describedby`), and offer suggestions to fix.
- **Links:** Use link text that makes sense out of context (avoid "click here"). Include `title` only when it adds value, not as the only label.
- **Dynamic Content & Announcements:** For content updates (modals, live regions), use `role="alert"` or `aria-live` appropriately and manage focus.
- **Media & Captions:** Provide captions/transcripts for videos; provide audio descriptions when necessary.
- **Focus Management:** When opening dialogs or routing to new content, move focus to the container and restore it when closed.
- **Timing & Animation:** Avoid flashing content; provide ways to pause/stop animations. Respect `prefers-reduced-motion`.

## Semantic HTML & SEO-Driven Accessibility

- **Meaningful Markup:** Use `<article>`, `<section>` and heading hierarchy to create a clear document outline — search engines and screen readers both benefit.
- **Descriptive Titles & Meta:** Ensure each page has unique `<title>` and descriptive `<meta name="description">` tags.
- **Canonical & hreflang:** Use canonical links and `hreflang` where relevant to avoid duplicate content issues.
- **Structured Data:** Add JSON-LD structured data (Schema.org) for courses, authors, and breadcrumbs — ensure all fields are accessible (visible content should match structured data).
- **Accessible Rich Snippets:** Any markup added for SEO should not break accessibility attributes — keep data visible or referenced in accessible markup.
- **Lazy-loading Considerations:** Ensure lazy-loaded content is discoverable by assistive tech (update `aria-busy`, move focus, ensure content loads into DOM in predictable order).

## ARIA: Use with Caution

- Prefer semantic HTML over ARIA whenever possible. ARIA should _enhance_ when semantics are insufficient.
- Use `role` attributes only when necessary, and keep ARIA patterns in sync with live behavior (e.g., `aria-expanded` on accordions).
- Avoid redundant or conflicting roles/attributes.

## Navigation & Routing (Single Page App concerns)

- When route changes, update document title and meta description programmatically.
- Move focus to an appropriate heading or the main content after navigation.
- Maintain skip links: provide a visible/invisible `a.skip-to-content` linking to `#main` to enable fast keyboard navigation.

## Forms & Interactive Components

- Use native controls when possible (buttons, inputs, selects). If custom controls are needed, mirror native semantics (keyboard events, roles, states).
- Ensure all form errors are announced and focus is set to the first invalid field.

## Testing Tools & Automation

- **Dev tools:** Lighthouse (Chrome), axe DevTools, WAVE, Accessibility Insights.
- **Linters:** `eslint-plugin-jsx-a11y` for React/JSX static checks.
- **Automated tests:** Integrate `axe-core` or `jest-axe` into unit and E2E tests. Run Lighthouse in CI for performance + accessibility scoring.
- **Manual checks:** Keyboard-only navigation, screen reader walkthrough (NVDA, VoiceOver), color contrast verification.

## CI Recommendations

- Add a Lighthouse accessibility audit step for pull requests and merges.
- Run `eslint-plugin-jsx-a11y` as part of linting.
- Fail PRs on severe accessibility regressions (configurable threshold from Lighthouse / axe reports).

## Common Pitfalls to Avoid

- Using `div`/`span` for controls without keyboard handling and appropriate roles.
- Relying solely on color to convey information (add icons/text).
- Hidden text that is visible to screen readers but not meaningful to sighted users.

## Quick Manual Audit Checklist

1. Page title and meta description present and unique.
2. Logical heading order, single `h1` present.
3. Keyboard travel: can reach all interactive elements and controls.
4. Images have appropriate `alt` attributes.
5. Color contrast meets WCAG thresholds.
6. Forms have labels and helpful error messages.
7. Focus states visible and focus order logical.
8. No automatic timeouts, or provide extension controls.

## Resources

- WCAG 2.1 / 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/
- axe-core: https://github.com/dequelabs/axe-core
- Lighthouse docs: https://developers.google.com/web/tools/lighthouse
- WAI-ARIA Authoring Practices: https://www.w3.org/TR/wai-aria-practices/
- `eslint-plugin-jsx-a11y`: https://github.com/jsx-eslint/eslint-plugin-jsx-a11y

## Next Steps

- Add this file to the repository root as `ACCESSIBILITY.md`.
- Enable `eslint-plugin-jsx-a11y` if not already configured and add CI checks.
- Run a baseline Lighthouse and axe report and attach to the project board/PR template.

---

If you want, I can also:

- Add `eslint-plugin-jsx-a11y` to the project and a baseline config.
- Create a PR template checklist that references `ACCESSIBILITY.md`.
