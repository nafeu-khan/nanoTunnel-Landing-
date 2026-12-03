import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config.js';
import { initCatalog, listApps } from './catalog.js';
import { getEntries } from './downloads.js';
import { loadStats, flushStats } from './stats.js';
import metaRoutes from './routes/meta.js';
import appsRoutes from './routes/apps.js';
import downloadRoutes from './routes/download.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);
app.set('etag', 'strong');

// One log line per request: METHOD path status ms. Successful health checks
// are not logged (the Docker HEALTHCHECK would spam the log).
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  const path = req.path; // capture now: sub-routers rewrite req.url
  const done = () => {
    res.off('finish', done);
    res.off('close', done);
    if (path === '/api/health' && res.statusCode < 400) return;
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const status = res.writableFinished ? res.statusCode : `${res.statusCode}(aborted)`;
    console.log(`${req.method} ${path} ${status} ${ms.toFixed(1)}ms`);
  };
  res.on('finish', done);
  res.on('close', done);
  next();
});

app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));

if (config.corsOrigins.length) {
  const any = config.corsOrigins.includes('*');
  app.use(
    '/api',
    cors({
      origin: any ? '*' : config.corsOrigins,
      methods: ['GET', 'HEAD'],
      exposedHeaders: ['Content-Disposition', 'Content-Length', 'Accept-Ranges', 'Content-Range', 'ETag'],
      maxAge: 600,
    }),
  );
}

app.use('/api', metaRoutes, appsRoutes, downloadRoutes);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = Number.isInteger(err.status ?? err.statusCode) ? (err.status ?? err.statusCode) : 500;
  if (status >= 500) console.error(`[error] ${req.method} ${req.path}:`, err);
  if (res.headersSent) return res.end();
  const message = status < 500 && err.expose !== false ? err.message || 'Bad request' : 'Internal server error';
  res.status(status).json({ error: message });
});

await initCatalog();
loadStats();
// Warm the listings so SHA-256 hashing starts before the first visitor.
for (const a of await listApps()) void getEntries(a.slug);

const server = app.listen(config.port, config.host, () => {
  console.log(`[server] listening on http://${config.host}:${config.port} (downloads: ${config.downloadsDir})`);
});
server.keepAliveTimeout = 65_000;

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[server] ${signal} received, shutting down`);
  flushStats();
  server.close(() => {
    flushStats();
    process.exit(0);
  });
  server.closeIdleConnections();
  // Long downloads may still be streaming; don't wait forever.
  setTimeout(() => {
    flushStats();
    process.exit(0);
  }, 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
