import { Router } from 'express';
import { getApp, listApps } from '../catalog.js';
import { listDownloads } from '../downloads.js';

const router = Router();

async function withDownloads(app) {
  return { ...app, downloads: await listDownloads(app.slug) };
}

router.get('/apps', async (req, res) => {
  const apps = await Promise.all((await listApps()).map(withDownloads));
  res.set('Cache-Control', 'no-cache');
  res.json({ apps });
});

router.get('/apps/:slug', async (req, res) => {
  const app = await getApp(req.params.slug);
  if (!app) return res.status(404).json({ error: 'Unknown app' });
  res.set('Cache-Control', 'no-cache');
  res.json(await withDownloads(app));
});

export default router;
