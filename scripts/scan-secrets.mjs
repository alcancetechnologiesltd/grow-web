#!/usr/bin/env node
// Secret scanner for files tracked by git. No dependencies.
//
//   node scripts/scan-secrets.mjs            scan every tracked file (working tree copy)
//   node scripts/scan-secrets.mjs --staged   scan the staged copy of added/changed files (pre-commit)
//
// Exits 1 when it finds something. It prints file:line and the pattern name,
// never the matched value. False positives go in .secret-scan-allowlist
// (see that file for the format). gitleaks was not installed when this was
// written; this is the fallback with high-confidence patterns only.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWLIST_FILE = '.secret-scan-allowlist';
const MAX_BYTES = 2 * 1024 * 1024;
const SKIP_FILES = [/(^|\/)pnpm-lock\.yaml$/, /(^|\/)package-lock\.json$/, /(^|\/)yarn\.lock$/];
const SKIP_EXT = /\.(png|jpe?g|gif|webp|avif|ico|svg|pdf|woff2?|ttf|otf|eot|mp3|mp4|webm|mov|zip|gz|tgz|br|wasm)$/i;

// Values that are obviously placeholders, not secrets.
const PLACEHOLDER = /(your|example|placeholder|changeme|change[-_]me|dummy|sample|redacted|replace|xxxx|\*\*\*\*|<[^>]*>|\$\{|\{\{|process\.env)/i;

// True when the value looks random enough to be a real secret.
function looksRandom(v) {
  if (PLACEHOLDER.test(v)) return false;
  if (/^(.)\1+$/.test(v)) return false;
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/].filter((r) => r.test(v)).length;
  if (/^[0-9a-f]+$/i.test(v) && /[0-9]/.test(v) && /[a-f]/i.test(v)) return true; // hex
  return classes >= 2 && new Set(v).size >= 10;
}

// Each rule: name, regex (global), and which capture group holds the value
// to sanity-check (0 = no check, the pattern alone is high-confidence).
const D = '-'.repeat(5);
const RULES = [
  { name: 'private-key', re: new RegExp(`${D}BEGIN[A-Z ]*PRIVATE KEY( BLOCK)?${D}`, 'g'), group: 0 },
  { name: 'aws-access-key-id', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, group: 0 },
  { name: 'aws-secret-access-key', re: /aws_?secret_?access_?key["']?\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})\b/gi, group: 1 },
  { name: 'stripe-paystack-secret-key', re: /\b((?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,})\b/g, group: 1 },
  { name: 'flutterwave-secret-key', re: /\b(FLWSECK(?:_TEST)?-[A-Za-z0-9]{16,}(?:-X)?)\b/g, group: 1 },
  { name: 'github-token', re: /\b((?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,}))\b/g, group: 1 },
  { name: 'slack-token', re: /\b(xox[abprs]-[A-Za-z0-9-]{10,})\b/g, group: 1 },
  { name: 'google-api-key', re: /\b(AIza[0-9A-Za-z_-]{35})\b/g, group: 1 },
  { name: 'sendgrid-api-key', re: /\b(SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,})\b/g, group: 1 },
  { name: 'jwt-token', re: /\b(eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g, group: 1 },
  { name: 'x-api-key-value', re: /x-api-key["']?\s*[:=,]\s*["']?([A-Za-z0-9_\-+/=.]{16,})/gi, group: 1 },
  { name: 'bearer-token', re: /\bBearer\s+([A-Za-z0-9_\-+/=.]{30,})/g, group: 1 },
  {
    // const JWT_SECRET = "....", apiKey: '....', "client_secret": "...."
    name: 'secret-assignment',
    re: /\b[A-Za-z0-9_]*(?:secret|api[_-]?key|private[_-]?key|access[_-]?token|auth[_-]?token|password|passwd)[A-Za-z0-9_]*["']?\s*[:=]\s*["'`]([^"'`\s]{24,})["'`]/gi,
    group: 1,
  },
  {
    // KEY=value lines in env-style files and shell scripts
    name: 'secret-env-line',
    re: /^\s*(?:export\s+)?[A-Z0-9_]*(?:SECRET|_KEY|TOKEN|PASSWORD|PASSWD)[A-Z0-9_]*=["']?([^\s"'#$]{24,})/gm,
    group: 1,
  },
  {
    // Postman / Insomnia variables and headers: {"key": "apiKey", "value": "..."}
    name: 'api-client-variable',
    re: /"key"\s*:\s*"[^"]*(?:api[-_]?key|token|secret|password)[^"]*"\s*,\s*"value"\s*:\s*"([^"]{16,})"/gi,
    group: 1,
  },
  { name: 'url-with-password', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'`]+:([^\s@/"'`]{6,})@[^\s"'`]+/gi, group: 1 },
];

function git(args, opts = {}) {
  return execFileSync('git', args, { encoding: opts.encoding ?? 'utf8', maxBuffer: 256 * 1024 * 1024, ...opts });
}

function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += '.*';
      i++;
      if (glob[i + 1] === '/') i++;
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

// Allowlist lines: <path-glob>[:<line>] <rule-name|*>  # reason (required)
function loadAllowlist(root) {
  const file = path.join(root, ALLOWLIST_FILE);
  if (!fs.existsSync(file)) return [];
  const entries = [];
  fs.readFileSync(file, 'utf8')
    .split('\n')
    .forEach((raw, i) => {
      const line = raw.trim();
      if (!line || line.startsWith('#')) return;
      const hash = line.indexOf('#');
      const reason = hash >= 0 ? line.slice(hash + 1).trim() : '';
      const [target, rule] = (hash >= 0 ? line.slice(0, hash) : line).trim().split(/\s+/);
      if (!target || !rule || !reason) {
        console.error(`${ALLOWLIST_FILE}:${i + 1}: needs "<path-glob>[:<line>] <rule|*>  # reason"`);
        process.exit(2);
      }
      const m = target.match(/^(.*?)(?::(\d+))?$/);
      entries.push({ path: globToRegExp(m[1]), line: m[2] ? Number(m[2]) : null, rule });
    });
  return entries;
}

function allowed(allow, file, line, rule) {
  return allow.some((a) => a.path.test(file) && (a.line === null || a.line === line) && (a.rule === '*' || a.rule === rule));
}

const staged = process.argv.includes('--staged');
const root = git(['rev-parse', '--show-toplevel']).trim();
process.chdir(root);
const allow = loadAllowlist(root);

const files = (staged
  ? git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'])
  : git(['ls-files', '-z'])
)
  .split('\0')
  .filter(Boolean);

function read(file) {
  if (staged) return git(['show', `:${file}`], { encoding: 'buffer' });
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return fs.readFileSync(file);
}

const findings = [];
for (const file of files) {
  // A tracked env file is a finding on its own (examples and templates are fine).
  if (/(^|\/)\.env(\.[^/]+)?$/.test(file) && !/\.(example|sample|template|dist)$/.test(file)) {
    if (!allowed(allow, file, 0, 'tracked-env-file')) findings.push({ file, line: 0, rule: 'tracked-env-file' });
  }
  if (SKIP_EXT.test(file) || SKIP_FILES.some((r) => r.test(file))) continue;
  if (file === 'scripts/scan-secrets.mjs' || file === ALLOWLIST_FILE) continue;
  const buf = read(file);
  if (!buf || buf.length > MAX_BYTES || buf.includes(0)) continue;
  const text = buf.toString('utf8');
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
  const lineOf = (idx) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= idx) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
  const seen = new Set();
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    for (const m of text.matchAll(rule.re)) {
      const value = rule.group ? m[rule.group] : m[0];
      if (rule.group && !looksRandom(value)) continue;
      const line = lineOf(m.index);
      const key = `${line}:${rule.name}`;
      if (seen.has(key) || allowed(allow, file, line, rule.name)) continue;
      seen.add(key);
      findings.push({ file, line, rule: rule.name, len: rule.group ? value.length : 0 });
    }
  }
}

if (findings.length) {
  console.error(`Secret scan: ${findings.length} possible secret(s) found${staged ? ' in staged files' : ''}:`);
  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  for (const f of findings) console.error(`  ${f.file}:${f.line}  ${f.rule}${f.len ? ` (${f.len} chars)` : ''}`);
  console.error(
    `\nRemove the secret (and rotate it if it was ever pushed), or, if it is a false positive,\n` +
      `add "<path>[:<line>] <rule>  # reason" to ${ALLOWLIST_FILE}.`,
  );
  process.exit(1);
}
console.log(`Secret scan: ${files.length} ${staged ? 'staged' : 'tracked'} file(s), no secrets found.`);
