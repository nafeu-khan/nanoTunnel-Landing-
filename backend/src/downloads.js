// Installer listing for DOWNLOADS_DIR/<slug>/<file>.
// - Only regular files (lstat; no symlinks, no dotfiles, no docs/signatures).
// - Listing cached per slug for a few seconds.
// - SHA-256 computed in the background (one file at a time), cached by
//   path+size+mtime; a sidecar "<file>.sha256" wins if present.
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from './config.js';
import { SLUG_RE } from './catalog.js';
import { getCount } from './stats.js';

const LIST_TTL_MS = 5000;

export const PLATFORMS = ['linux', 'windows', 'macos', 'android', 'other'];

// Order matters: it is both the matching order and the preference order.
const KINDS = [
  { suffix: '.appimage', kind: 'AppImage', platform: 'linux', label: 'Linux AppImage' },
  { suffix: '.deb', kind: 'deb', platform: 'linux', label: 'Debian / Ubuntu (.deb)' },
  { suffix: '.rpm', kind: 'rpm', platform: 'linux', label: 'Fedora / RHEL / openSUSE (.rpm)' },
  { suffix: '.msi', kind: 'msi', platform: 'windows', label: 'Windows installer (.msi)' },
  { suffix: '.exe', kind: 'exe', platform: 'windows', label: 'Windows installer (.exe)' },
  { suffix: '.dmg', kind: 'dmg', platform: 'macos', label: 'macOS disk image (.dmg)' },
  { suffix: '.app.tar.gz', kind: 'app.tar.gz', platform: 'macos', label: 'macOS app bundle (.app.tar.gz)' },
  { suffix: '.apk', kind: 'apk', platform: 'android', label: 'Android APK' },
];
const KIND_RANK = new Map(KINDS.map((k, i) => [k.kind, i]));
const PLATFORM_RANK = new Map(PLATFORMS.map((p, i) => [p, i]));
const ARCH_RANK = { universal: 0, x64: 1, null: 2, arm64: 3 };

// ---------------------------------------------------------------- parsing

function classify(name) {
  const lower = name.toLowerCase();
  const known = KINDS.find((k) => lower.endsWith(k.suffix));
  if (known) return { kind: known.kind, platform: known.platform, label: known.label };
  const m = /\.((?:tar\.)?[a-z0-9]{1,10})$/.exec(lower);
  const ext = m ? m[1] : null;
  return { kind: ext ?? 'file', platform: 'other', label: ext ? `Download (.${ext})` : 'Download' };
}

function parseArch(name) {
  const n = name.toLowerCase();
  const tok = (alts) => new RegExp(`(?:^|[^a-z0-9])(?:${alts})(?=[^a-z0-9]|$)`).test(n);
  if (tok('universal')) return 'universal';
  if (tok('arm64|aarch64')) return 'arm64';
  if (tok('x86_64|amd64|x64')) return 'x64';
  return null;
}

function parseVersion(name) {
  const m = /[_-]v?(\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)(?:[.\d]*))?)(?=[_.-]|$)/i.exec(name);
  return m ? m[1] : null;
}

function compareVersions(a, b) {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const pa = a.split(/[.-]/);
  const pb = b.split(/[.-]/);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (x === undefined) return -1; // 1.2.3 is newer than 1.2.3-rc.1
    if (y === undefined) return 1;
    const nx = Number(x);
    const ny = Number(y);
    if (Number.isFinite(nx) && Number.isFinite(ny)) {
      if (nx !== ny) return ny - nx; // newer first
    } else if (x !== y) return x < y ? 1 : -1;
  }
  return 0;
}

export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(1)} ${units[i]}`;
}

function isListable(name) {
  const lower = name.toLowerCase();
  return !(
    name.startsWith('.') ||
    lower.startsWith('readme') ||
    lower.endsWith('.md') ||
    lower.endsWith('.sha256') ||
    lower.endsWith('.sig') ||
    lower.endsWith('.idsig') ||
    lower.endsWith('.tmp') ||
    lower.endsWith('.part')
  );
}

// ---------------------------------------------------------------- hashing

const hashCache = new Map(); // absPath -> { key, sha256 }
const queue = [];
const queued = new Set(); // absPath|key
let hashing = false;

function hashKey(st) {
  return `${st.size}:${st.mtimeMs}`;
}

function cachedHash(absPath, key) {
  const hit = hashCache.get(absPath);
  return hit && hit.key === key ? hit.sha256 : null;
}

function scheduleHash(absPath, key) {
  if (cachedHash(absPath, key)) return;
  const id = `${absPath}|${key}`;
  if (queued.has(id)) return;
  queued.add(id);
  queue.push({ absPath, key, id });
  if (!hashing) void drain();
}

async function drain() {
  hashing = true;
  while (queue.length) {
    const job = queue.shift();
    try {
      const sha256 = await hashFile(job.absPath);
      // Only keep it if the file did not change while hashing.
      const st = await fsp.lstat(job.absPath);
      if (st.isFile() && hashKey(st) === job.key) hashCache.set(job.absPath, { key: job.key, sha256 });
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn(`[downloads] hash failed for ${job.absPath}: ${err.message}`);
    } finally {
      queued.delete(job.id);
    }
  }
  hashing = false;
}

function hashFile(absPath) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    const rs = fs.createReadStream(absPath, { highWaterMark: 1 << 20 });
    rs.on('data', (chunk) => h.update(chunk));
    rs.on('error', reject);
    rs.on('end', () => resolve(h.digest('hex')));
  });
}

async function readSidecar(absPath) {
  try {
    const st = await fsp.lstat(absPath);
    if (!st.isFile() || st.size > 4096) return null;
    const text = await fsp.readFile(absPath, 'utf8');
    const m = /^\s*([0-9a-fA-F]{64})(?![0-9a-fA-F])/.exec(text);
    return m ? m[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- listing

const listCache = new Map(); // slug -> { at, promise }

async function scan(slug) {
  const dir = path.join(config.downloadsDir, slug);
  let dirents;
  try {
    const dst = await fsp.lstat(dir);
    if (!dst.isDirectory()) return [];
    dirents = await fsp.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err.code !== 'ENOENT' && err.code !== 'ENOTDIR') console.warn(`[downloads] cannot read ${dir}: ${err.message}`);
    return [];
  }
  const names = new Set(dirents.map((d) => d.name));
  const entries = [];
  for (const d of dirents) {
    const name = d.name;
    if (!isListable(name)) continue;
    const absPath = path.join(dir, name);
    let st;
    try {
      st = await fsp.lstat(absPath);
    } catch {
      continue;
    }
    if (!st.isFile()) continue; // skips symlinks, dirs, sockets, ...
    const key = hashKey(st);
    const sidecar = names.has(`${name}.sha256`) ? await readSidecar(path.join(dir, `${name}.sha256`)) : null;
    if (!sidecar) scheduleHash(absPath, key);
    entries.push({
      slug,
      name,
      absPath,
      dir,
      key,
      sidecar,
      size: st.size,
      mtime: st.mtime,
      arch: parseArch(name),
      version: parseVersion(name),
      ...classify(name),
    });
  }
  entries.sort(
    (a, b) =>
      PLATFORM_RANK.get(a.platform) - PLATFORM_RANK.get(b.platform) ||
      (KIND_RANK.get(a.kind) ?? 99) - (KIND_RANK.get(b.kind) ?? 99) ||
      a.kind.localeCompare(b.kind) ||
      ARCH_RANK[a.arch] - ARCH_RANK[b.arch] ||
      compareVersions(a.version, b.version) ||
      a.name.localeCompare(b.name),
  );
  return entries;
}

/** Internal entries for a slug (cached ~5 s). Unknown/invalid slugs -> []. */
export async function getEntries(slug) {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug)) return [];
  const now = Date.now();
  const hit = listCache.get(slug);
  if (hit && now - hit.at < LIST_TTL_MS) return hit.promise;
  const promise = scan(slug);
  listCache.set(slug, { at: now, promise });
  return promise;
}

function toPublic(e) {
  return {
    file: e.name,
    platform: e.platform,
    kind: e.kind,
    label: e.label,
    arch: e.arch,
    version: e.version,
    size: e.size,
    sizeLabel: formatSize(e.size),
    sha256: e.sidecar ?? cachedHash(e.absPath, e.key),
    updatedAt: e.mtime.toISOString(),
    downloads: getCount(e.slug, e.name),
    url: `/api/download/${e.slug}/${encodeURIComponent(e.name)}`,
  };
}

/** Public Download[] for a slug. */
export async function listDownloads(slug) {
  return (await getEntries(slug)).map(toPublic);
}

/** Exact-name lookup in the current listing; never builds paths from input. */
export async function findEntry(slug, file) {
  if (typeof file !== 'string') return null;
  return (await getEntries(slug)).find((e) => e.name === file) ?? null;
}

// Without an explicit ?arch=, desktop Linux/Windows visitors get x64 (or
// universal / arch-less) builds before arm64 ones.
const DEFAULT_ARCH = { linux: 'x64', windows: 'x64' };

/** Best installer for a platform, per KINDS preference; optional arch hint. */
export async function findLatest(slug, platform, arch = null) {
  const kinds = KINDS.filter((k) => k.platform === platform).map((k) => k.kind);
  if (!kinds.length) return null;
  let candidates = (await getEntries(slug)).filter((e) => kinds.includes(e.kind));
  const want = arch ?? DEFAULT_ARCH[platform] ?? null;
  if (want) {
    const matching = candidates.filter(
      (e) => e.arch === want || e.arch === 'universal' || (!arch && e.arch === null),
    );
    if (matching.length) candidates = matching;
  }
  // Already sorted by kind preference, arch, newest version.
  return candidates[0] ?? null;
}
