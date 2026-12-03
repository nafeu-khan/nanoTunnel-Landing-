import { connection } from "next/server";
import { FALLBACK_APPS } from "./fallback";
import type { App } from "./types";

const BACKEND = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");

/** Catalog + downloads from the Express backend. Falls back to built-in data if it is down. */
export async function getApps(): Promise<{ apps: App[]; online: boolean }> {
  await connection(); // always render per request: downloads change without a rebuild
  try {
    const res = await fetch(`${BACKEND}/api/apps`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`backend ${res.status}`);
    const data = (await res.json()) as { apps: App[] };
    return { apps: data.apps, online: true };
  } catch (err) {
    console.warn("[landing] backend unavailable, using fallback catalog:", (err as Error).message);
    return { apps: FALLBACK_APPS, online: false };
  }
}

export async function getApp(slug: string): Promise<App | null> {
  const { apps } = await getApps();
  return apps.find((a) => a.slug === slug) ?? null;
}
