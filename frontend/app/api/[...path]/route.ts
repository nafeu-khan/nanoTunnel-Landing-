import type { NextRequest } from "next/server";

/**
 * Runtime proxy to the Express backend, so the site needs one public port and
 * BACKEND_URL can change without a rebuild. Streams bodies (large installers),
 * passes Range / conditional headers and redirects through untouched.
 */
const BACKEND = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/+$/, "");

const FORWARD_REQ = ["range", "if-range", "if-none-match", "if-modified-since", "user-agent", "accept"];
const DROP_RES = new Set(["connection", "keep-alive", "transfer-encoding", "content-encoding"]);

async function proxy(req: NextRequest, method: "GET" | "HEAD") {
  const url = new URL(req.url);
  const target = `${BACKEND}${url.pathname}${url.search}`;

  const headers = new Headers({ "accept-encoding": "identity" });
  for (const h of FORWARD_REQ) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) headers.set("x-forwarded-for", fwd);

  let res: Response;
  try {
    res = await fetch(target, { method, headers, redirect: "manual", cache: "no-store" });
  } catch {
    return Response.json({ error: "Download service is unavailable. Please try again shortly." }, { status: 502 });
  }

  const out = new Headers();
  res.headers.forEach((value, key) => {
    if (!DROP_RES.has(key)) out.set(key, value);
  });
  return new Response(method === "HEAD" ? null : res.body, { status: res.status, headers: out });
}

export function GET(req: NextRequest) {
  return proxy(req, "GET");
}

export function HEAD(req: NextRequest) {
  return proxy(req, "HEAD");
}
