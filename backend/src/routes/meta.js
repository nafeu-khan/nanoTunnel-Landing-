import { Router } from 'express';
import { config } from '../config.js';

const router = Router();

router.get('/health', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

router.get('/site', (req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  res.json(config.site);
});

export default router;
