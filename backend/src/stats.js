// Per-file download counters: in memory, persisted to STATS_FILE as
// {"version":1,"counts":{"<slug>/<file>":n}} with a debounced atomic write.
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

const WRITE_DELAY_MS = 2000;
const counts = new Map();
let timer = null;
let dirty = false;

const keyOf = (slug, file) => `${slug}/${file}`;

export function loadStats() {
  try {
    const json = JSON.parse(fs.readFileSync(config.statsFile, 'utf8'));
    const src = json && typeof json.counts === 'object' && json.counts ? json.counts : {};
    for (const [k, v] of Object.entries(src)) {
      if (Number.isSafeInteger(v) && v > 0) counts.set(k, v);
    }
    console.log(`[stats] loaded ${counts.size} counter(s) from ${config.statsFile}`);
  } catch (err) {
    if (err.code === 'ENOENT') console.log(`[stats] no stats file yet at ${config.statsFile}`);
    else console.warn(`[stats] ignoring unreadable stats file (${err.message})`);
  }
}

export function getCount(slug, file) {
  return counts.get(keyOf(slug, file)) ?? 0;
}

export function increment(slug, file) {
  const k = keyOf(slug, file);
  counts.set(k, (counts.get(k) ?? 0) + 1);
  dirty = true;
  if (!timer) {
    timer = setTimeout(() => {
      timer = null;
      flushStats();
    }, WRITE_DELAY_MS);
    timer.unref();
  }
}

/** Write now (synchronously) if anything changed. Safe to call on shutdown. */
export function flushStats() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (!dirty) return;
  dirty = false;
  const tmp = `${config.statsFile}.${process.pid}.tmp`;
  try {
    fs.mkdirSync(path.dirname(config.statsFile), { recursive: true });
    const data = { version: 1, updatedAt: new Date().toISOString(), counts: Object.fromEntries(counts) };
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
    fs.renameSync(tmp, config.statsFile);
  } catch (err) {
    dirty = true; // retry on the next increment / shutdown
    console.error(`[stats] failed to write ${config.statsFile}: ${err.message}`);
    try { fs.unlinkSync(tmp); } catch { /* ignore */ }
  }
}
