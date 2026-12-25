// Private review page for reels, at /studio. Runs only on Cloudflare Pages.
// Needs a D1 binding named DB and a secret named STUDIO_PASSWORD (12 characters or more).
import { loginPage, studioPage } from "../../studio/page.js";

const DAYS = 30;
const STATUSES = ["To review", "Script approved", "Changes needed", "Video approved", "Posted"];
const MAX_TEXT = 1_900_000; // D1 rows stop at 2 MB
const MAX_CHUNKS = 100;

const TABLES = [
  `CREATE TABLE IF NOT EXISTS reels (id TEXT PRIMARY KEY, data TEXT NOT NULL, strip TEXT,
   status TEXT NOT NULL DEFAULT 'To review', note TEXT NOT NULL DEFAULT '', video INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS chunks (id TEXT, n INTEGER, data TEXT NOT NULL, PRIMARY KEY (id, n))`,
  `CREATE TABLE IF NOT EXISTS tries (ip TEXT, at INTEGER)`,
];

const encoder = new TextEncoder();
async function sign(password, text) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(text)));
}
const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function makeSession(password, now = Date.now()) {
  const until = String(now + DAYS * 864e5);
  return `${until}.${hex(await sign(password, "studio:" + until))}`;
}
export async function validSession(password, cookie, now = Date.now()) {
  const value = /(?:^|;\s*)studio=(\d+)\.([0-9a-f]{64})(?:;|$)/.exec(cookie || "");
  if (!value || Number(value[1]) < now) return false;
  return same(value[2], hex(await sign(password, "studio:" + value[1])));
}

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
};
const json = (body, status = 200) => Response.json(body, { status, headers });
const plain = (body, status = 200) => new Response(body, { status, headers });
function html(make, status = 200) {
  const nonce = crypto.randomUUID();
  return new Response(make(nonce), {
    status,
    headers: {
      ...headers,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src data:; ` +
        "media-src blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}

async function login(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const now = Date.now();
  await env.DB.prepare("DELETE FROM tries WHERE at < ?").bind(now - 9e5).run();
  const { count } = await env.DB.prepare("SELECT COUNT(*) AS count FROM tries WHERE ip = ?").bind(ip).first();
  if (count >= 8) return html((n) => loginPage(n, "Too many tries. Wait 15 minutes."), 429);
  const given = String((await request.formData()).get("password") || "");
  const [a, b] = await Promise.all([sign(env.STUDIO_PASSWORD, given), sign(env.STUDIO_PASSWORD, env.STUDIO_PASSWORD)]);
  if (!same(hex(a), hex(b))) {
    await env.DB.prepare("INSERT INTO tries VALUES (?, ?)").bind(ip, now).run();
    return html((n) => loginPage(n, "That password is not right."), 401);
  }
  return new Response(null, {
    status: 303,
    headers: {
      ...headers,
      Location: "/studio/",
      "Set-Cookie": `studio=${await makeSession(env.STUDIO_PASSWORD)}; Path=/studio; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`,
    },
  });
}

async function api(request, env, [kind, id, part]) {
  const { DB } = env;
  const { method } = request;
  if (kind === "reels" && method === "GET") {
    const { results } = await DB.prepare("SELECT id, data, status, note, video FROM reels").all();
    return json(results.map(({ data, ...rest }) => ({ ...JSON.parse(data), ...rest })));
  }
  if (!/^[a-z0-9-]{1,60}$/.test(id || "")) return plain("Unknown reel", 404);

  if (kind === "strip" && method === "GET") {
    const row = await DB.prepare("SELECT strip FROM reels WHERE id = ?").bind(id).first();
    return plain(row?.strip || "", row ? 200 : 404);
  }
  if (kind === "reel" && method === "PUT") {
    const text = await request.text();
    if (text.length > MAX_TEXT) return plain("That reel is too large", 413);
    const { strip, ...data } = JSON.parse(text);
    if (data.id !== id || !data.name || !Array.isArray(data.scenes)) return plain("Not a reel", 400);
    if (strip && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(strip)) return plain("Bad picture", 400);
    const status = STATUSES.includes(data.status) ? data.status : STATUSES[0];
    delete data.status;
    // Your status, note and video survive a new import.
    await DB.prepare(
      `INSERT INTO reels (id, data, strip, status) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET data = excluded.data, strip = excluded.strip`,
    ).bind(id, JSON.stringify(data), strip || "", status).run();
    return json({ ok: true });
  }
  if (kind === "review" && method === "PUT") {
    const { status, note } = await request.json();
    if (!STATUSES.includes(status) || typeof note !== "string" || note.length > 5000) return plain("Bad review", 400);
    const done = await DB.prepare("UPDATE reels SET status = ?, note = ? WHERE id = ?").bind(status, note, id).run();
    return done.meta.changes ? json({ ok: true }) : plain("Unknown reel", 404);
  }
  if (kind === "video") {
    // Kept as text pieces, so a video fits in D1 without a paid file store.
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n >= MAX_CHUNKS) return plain("Bad piece", 400);
    if (method === "GET") {
      const row = await DB.prepare("SELECT data FROM chunks WHERE id = ? AND n = ?").bind(id, n).first();
      return plain(row?.data || "", row ? 200 : 404);
    }
    if (method === "PUT") {
      const text = await request.text();
      const total = Number(new URL(request.url).searchParams.get("total"));
      if (text.length > MAX_TEXT || !/^[A-Za-z0-9+/=]+$/.test(text) || !(total > n && total <= MAX_CHUNKS)) {
        return plain("Bad piece", 400);
      }
      if (n === 0) {
        await DB.batch([
          DB.prepare("UPDATE reels SET video = 0 WHERE id = ?").bind(id),
          DB.prepare("DELETE FROM chunks WHERE id = ?").bind(id),
        ]);
      }
      await DB.prepare("INSERT OR REPLACE INTO chunks VALUES (?, ?, ?)").bind(id, n, text).run();
      if (n === total - 1) await DB.prepare("UPDATE reels SET video = ? WHERE id = ?").bind(total, id).run();
      return json({ ok: true });
    }
  }
  return plain("Not found", 404);
}

export async function onRequest({ request, env, params }) {
  if (!env.DB || (env.STUDIO_PASSWORD || "").length < 12) {
    return html((n) => loginPage(n, "Not set up yet. Add the DB binding and a STUDIO_PASSWORD of 12 or more characters in Cloudflare, then redeploy.", true), 503);
  }
  const url = new URL(request.url);
  const path = params.path || [];
  if (request.method !== "GET" && request.headers.get("Origin") !== url.origin) return plain("Not allowed", 403);
  try {
    await env.DB.batch(TABLES.map((sql) => env.DB.prepare(sql)));
    if (path[0] === "login" && request.method === "POST") return await login(request, env);
    const signedIn = await validSession(env.STUDIO_PASSWORD, request.headers.get("Cookie"));
    if (path[0] === "api") return signedIn ? await api(request, env, path.slice(1)) : plain("Sign in first", 401);
    if (path.length) return plain("Not found", 404);
    return html(signedIn ? studioPage : (n) => loginPage(n));
  } catch (error) {
    console.error(error);
    return plain("Something went wrong. Try again.", 500);
  }
}
