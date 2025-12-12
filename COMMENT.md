**Purpose**

- **What:**: Project-wide conventions for inline and block comments, doc comments, and special comment tags.
- **Why:**: Keep code readable, consistent, and maintainable across contributors and teams.

**General Principles**

- **English:**: Write comments in clear, idiomatic English.
- **Be Useful:**: Prefer self-documenting code; comment where intent, trade-offs, or non-obvious behavior exists.
- **Concise:**: Keep comments short and focused (aim for a single idea per comment).
- **Up-to-date:**: Treat comments as code — update or remove them when code changes.
- **No Dead Code:**: Do not leave commented-out code. Use version control to recover removed code.

**Formatting & Style**

- **Line length:**: Wrap comments at 100 characters where practical.
- **Tone:**: Use imperative mood for TODOs and instructions (e.g., "Fix null-handling for X").
- **Spelling & Grammar:**: Proofread — typos reduce trust in comments.

**Languages & Files (JS/TS/React / Next.js)**

- **Single-line comments:** Use `//` for short clarifications or small notes.
  Example:
  ```ts
  // Use the cached value to avoid re-fetching on every render
  const data = useCachedData(key);
  ```
- **Block comments:** Use `/* ... */` sparingly for multi-line notes where necessary.
  Example:
  ```ts
  /*
   * We intentionally use a shallow copy here because the API expects
   * object identity to be preserved for certain fields.
   */
  ```
- **Doc comments (TSDoc/JSDoc):** Use `/** ... */` for exported functions, classes, components, hooks,
  and public APIs. Include `@param`, `@returns`, `@throws` (if applicable), and short examples.
  Example:
  ```ts
  /**
   * Fetches user profile from the API.
   * @param id - Unique user identifier
   * @returns Promise resolving to the user profile
   * @example
   * const profile = await getUserProfile('user_123');
   */
  export async function getUserProfile(id: string): Promise<User> { ... }
  ```

**React / JSX Specific**

- **Component comments:** Add a short one-line description above component definitions explaining purpose and
  any important behavior or performance characteristics.
  ```tsx
  /**
   * `CourseCard` — displays course metadata and progress.
   * Avoid heavy computations inside render.
   */
  export function CourseCard(props: CourseCardProps) { ... }
  ```
- **JSX inline comments:** Use sparingly and only when JSX structure is non-obvious.

**TODO / FIXME / NOTE / HACK**

- **Format:** Use uppercase tag, colon, short message, and optionally a ticket reference.
  - Good: `// TODO: Replace with new pricing API (ISSUE-1234)`
  - Good: `// FIXME: handle null user in edge case (PR #234)`
- **Follow-up:** Create a ticket if the TODO is non-trivial. Don’t leave long-term tasks as stray comments.

**Lint Directive Comments**

- **Explain why:** When using `// eslint-disable-next-line` or similar, always add a short explanation and link to
  a ticket or rule exemption. Example:
  ```ts
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- legacy API returns any, tracked in ISSUE-987
  function legacyHandler(payload: any) { ... }
  ```

**Security & Secrets**

- **Never** put secrets, tokens, or credentials in comments. Use environment variables and secure storage.

**When to Comment vs. When to Refactor**

- Prefer refactoring (clear names, small functions) over explanatory comments. Use comments to explain "why",
  not "what".

**Examples: Good vs Poor**

- Good:
  ```ts
  // Retry up to 3 times because the upstream often times out under load
  await retry(fetchSomething, { attempts: 3 });
  ```
- Poor:
  ```ts
  // fetchSomething gets data
  const res = fetchSomething();
  ```

**On Documentation & READMEs**

- Keep high-level design decisions and architecture notes in the repo `README.md` or a `docs/` folder — not in line comments.

**Maintenance Checklist (for reviewers)**

- Ensure exported APIs have TSDoc.
- Confirm `TODO`/`FIXME` comments reference tickets or are short-lived.
- Remove commented-out code before merging.

**Contacts / Questions**

- If you’re unsure about adding or updating comments, ask the code owner or open a short PR with a note.

---

Last updated: 2025-12-12
