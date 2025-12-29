// Small client-side validation and sanitization helpers
export function sanitizeString(input: string) {
  return input.replace(/[\u0000-\u001F\u007F<>]/g, "").trim();
}

export function validateEmail(email: string) {
  const e = sanitizeString(email).toLowerCase();
  // simple email regex - good for client validation only
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(e) ? e : null;
}

export function validatePassword(password: string) {
  const p = (password || "").trim();
  if (p.length < 8) return null;
  if (p.length > 128) return null;

  // must contain at least one lowercase letter
  if (!/(?=.*[a-z])/.test(p)) return null;
  // must contain at least one uppercase letter
  if (!/(?=.*[A-Z])/.test(p)) return null;
  // must contain at least one digit
  if (!/(?=.*\d)/.test(p)) return null;
  // must contain at least one special character (non-word) or underscore
  if (!/(?=.*[\W_])/.test(p)) return null;

  return p;
}

// Return a human-friendly validation error for the given password, or null if valid
export function passwordValidationError(password: string): string | null {
  const p = (password || "").trim();
  if (p.length < 8) return "Password must be at least 8 characters.";
  if (p.length > 128) return "Password must be at most 128 characters.";
  if (!/(?=.*[a-z])/.test(p))
    return "Password must contain a lowercase letter.";
  if (!/(?=.*[A-Z])/.test(p))
    return "Password must contain an uppercase letter.";
  if (!/(?=.*\d)/.test(p)) return "Password must contain a number.";
  if (!/(?=.*[\W_])/.test(p))
    return "Password must contain a special character.";
  return null;
}

export function validateName(name: string) {
  const n = sanitizeString(name);
  if (n.length < 2 || n.length > 100) return null;
  return n;
}
