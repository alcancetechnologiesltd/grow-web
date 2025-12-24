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
  return p;
}

export function validateName(name: string) {
  const n = sanitizeString(name);
  if (n.length < 2 || n.length > 100) return null;
  return n;
}
