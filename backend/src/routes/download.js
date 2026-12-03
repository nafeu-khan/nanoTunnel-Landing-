import { Router } from 'express';
import { getApp } from '../catalog.js';
import { findEntry, findLatest, PLATFORMS } from '../downloads.js';
import { increment } from '../stats.js';

const router = Router();
const ARCHES = new Set(['x64', 'arm64', 'universal']);

const notFound = (res, msg = 'File not found') => res.status(404).json({ error: msg });

// GET /api/download/:slug/latest/:platform[?arch=x64|arm64|universal] -> 302
router.get('/download/:slug/latest/:platform', async (req, res) => {
  const { slug, platform } = req.params;
  if (!(await getApp(slug))) return notFound(res, 'Unknown app');
  if (!PLATFORMS.includes(platform) || platform === 'other') return notFound(res, 'Unknown platform');
  const arch = ARCHES.has(req.query.arch) ? req.query.arch : null;
  const entry = await findLatest(slug, platform, arch);
  if (!entry) return notFound(res, 'No download for this platform yet');
  res.set('Cache-Control', 'no-store');
  res.redirect(302, `/api/download/${slug}/${encodeURIComponent(entry.name)}`);
});

// Count full downloads and ranges that start at byte 0 (not resumed chunks).
function shouldCount(req) {
  if (req.method !== 'GET') return false;
  const range = req.headers.range;
  return !range || /^\s*bytes\s*=\s*0\s*-/i.test(range);
}

// GET /api/download/:slug/:file -> the file, as an attachment
router.get('/download/:slug/:file', async (req, res, next) => {
  const { slug, file } = req.params;
  if (!(await getApp(slug))) return notFound(res, 'Unknown app');
  // `file` must be exactly a name from the current listing; nothing from the
  // request is ever joined into a filesystem path.
  const entry = await findEntry(slug, file);
  if (!entry) return notFound(res);

  const count = shouldCount(req);
  res.download(
    entry.name,
    entry.name,
    {
      root: entry.dir,
      dotfiles: 'deny',
      acceptRanges: true,
      etag: true,
      lastModified: true,
      cacheControl: true,
      maxAge: 0,
    },
    (err) => {
      if (!err) {
        if (count && (res.statusCode === 200 || res.statusCode === 206)) increment(slug, entry.name);
        return;
      }
      if (err.code === 'ECONNABORTED' || err.code === 'ECONNRESET' || res.headersSent) return;
      if (err.status === 404 || err.code === 'ENOENT') return notFound(res);
      next(err);
    },
  );
});

export default router;
