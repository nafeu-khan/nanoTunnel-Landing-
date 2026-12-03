// App catalog: data/apps.json (or CATALOG_FILE). Re-read when the file's
// mtime changes (checked at most every few seconds), so a mounted catalog can
// be edited without a restart. A broken edit keeps the last good catalog.
import fs from 'node:fs/promises';
import { config } from './config.js';

export const SLUG_RE = /^[a-z0-9-]{1,64}$/;
const STATUSES = new Set(['available', 'beta', 'soon']);
const CHECK_EVERY_MS = 5000;

let apps = [];
let bySlug = new Map();
let loadedMtime = -1;
let checkedAt = 0;

const s = (v, def = null) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : def);

function normalize(raw) {
  if (!raw || typeof raw !== 'object' || !SLUG_RE.test(raw.slug ?? '')) return null;
  return {
    slug: raw.slug,
    name: s(raw.name, raw.slug),
    status: STATUSES.has(raw.status) ? raw.status : 'soon',
    tagline: s(raw.tagline, ''),
    description: s(raw.description, ''),
    icon: s(raw.icon),
    accent: s(raw.accent),
    version: s(raw.version),
    platforms: Array.isArray(raw.platforms) ? raw.platforms.filter((p) => typeof p === 'string') : [],
    features: Array.isArray(raw.features)
      ? raw.features
          .filter((f) => f && typeof f === 'object')
          .map((f) => ({ title: s(f.title, ''), body: s(f.body, ''), icon: s(f.icon) }))
      : [],
    links: raw.links && typeof raw.links === 'object' && !Array.isArray(raw.links) ? { ...raw.links } : {},
  };
}

async function load(mtimeMs) {
  const json = JSON.parse(await fs.readFile(config.catalogFile, 'utf8'));
  const list = Array.isArray(json) ? json : json.apps;
  if (!Array.isArray(list)) throw new Error('catalog must be an array or {apps: [...]}');
  const next = [];
  const map = new Map();
  for (const raw of list) {
    const app = normalize(raw);
    if (!app) {
      console.warn(`[catalog] skipping invalid entry: ${JSON.stringify(raw?.slug ?? raw)}`);
      continue;
    }
    if (map.has(app.slug)) {
      console.warn(`[catalog] duplicate slug ignored: ${app.slug}`);
      continue;
    }
    map.set(app.slug, app);
    next.push(app);
  }
  apps = next;
  bySlug = map;
  loadedMtime = mtimeMs;
}

async function refresh() {
  const now = Date.now();
  if (now - checkedAt < CHECK_EVERY_MS && loadedMtime !== -1) return;
  checkedAt = now;
  try {
    const st = await fs.stat(config.catalogFile);
    if (st.mtimeMs !== loadedMtime) await load(st.mtimeMs);
  } catch (err) {
    console.error(`[catalog] failed to load ${config.catalogFile}: ${err.message}`);
  }
}

/** Load at startup; throws if the catalog cannot be read at all. */
export async function initCatalog() {
  const st = await fs.stat(config.catalogFile);
  await load(st.mtimeMs);
  checkedAt = Date.now();
  console.log(`[catalog] ${apps.length} app(s) from ${config.catalogFile}`);
}

export async function listApps() {
  await refresh();
  return apps;
}

export async function getApp(slug) {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) return null;
  await refresh();
  return bySlug.get(slug) ?? null;
}
