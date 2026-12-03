// All configuration comes from the environment, with defaults.
// Relative paths are resolved against the backend root (not the cwd).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const env = process.env;

function str(name, def = '') {
  const v = env[name];
  return v === undefined || v.trim() === '' ? def : v.trim();
}

function int(name, def) {
  const n = Number.parseInt(str(name, ''), 10);
  return Number.isFinite(n) && n > 0 ? n : def;
}

function dir(name, def) {
  return path.resolve(ROOT_DIR, str(name, def));
}

function list(name) {
  return str(name, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

// Express "trust proxy": accepts true/false, a hop count, or a comma list of
// addresses / subnets / preset names (loopback, linklocal, uniquelocal).
function trustProxy(raw) {
  if (raw === 'true') return true;
  if (raw === 'false' || raw === '') return false;
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

export const config = Object.freeze({
  port: int('PORT', 4000),
  host: str('HOST', '0.0.0.0'),
  downloadsDir: dir('DOWNLOADS_DIR', './downloads'),
  catalogFile: dir('CATALOG_FILE', './data/apps.json'),
  statsFile: dir('STATS_FILE', './data/stats/downloads.json'),
  corsOrigins: list('CORS_ORIGIN'), // empty = same-origin only (no CORS headers)
  trustProxy: trustProxy(str('TRUST_PROXY', 'loopback, linklocal, uniquelocal')),
  site: Object.freeze({
    name: str('SITE_NAME', 'nanoApps'),
    tagline: str('SITE_TAGLINE', null),
    description: str('SITE_DESCRIPTION', null),
    contactEmail: str('CONTACT_EMAIL', null),
    githubUrl: str('GITHUB_URL', null),
  }),
});
