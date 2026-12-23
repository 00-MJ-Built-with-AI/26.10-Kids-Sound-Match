import { createHash } from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

interface Options {
  allowPlaceholders: boolean;
  telemetryUrl: string;
  /** Optional cloud backup of parents' own packs (Supabase). */
  supabaseUrl: string;
  /** Published in build-info.json, so a device can tell it is behind. */
  build: { time: string; commit: string; message: string };
}

/** Shape of /assets/packs/index.json. Browsers can't list folders, so this replaces the folder scan. */
export interface AssetIndex {
  /** Pack ids that have a packs/<id>/manifest.json. */
  packs: string[];
  /** Every real content file under /assets, e.g. "packs/animals/cat_sound.mp3". */
  files: string[];
  /** Every placeholder file under /placeholders (development and test builds only). */
  placeholders: string[];
}

const CONTENT_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (d: string) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (!/^(desktop\.ini|\.DS_Store|Thumbs\.db)$/i.test(entry.name)) {
        out.push(path.relative(dir, full).split(path.sep).join('/'));
      }
    }
  };
  walk(dir);
  return out.sort();
}

export function buildAssetIndex(assetsDir: string, placeholderDir: string | null): AssetIndex {
  const files = listFiles(assetsDir).filter((f) => f !== 'packs/index.json');
  const packs = files.filter((f) => /^packs\/[^/]+\/manifest\.json$/.test(f)).map((f) => f.split('/')[1]);
  return { packs, files, placeholders: placeholderDir ? listFiles(placeholderDir) : [] };
}

function originOf(url: string, name: string): string {
  try {
    return new URL(url).origin;
  } catch {
    throw new Error(`${name} is not a valid URL: ${url}`);
  }
}

/**
 * Blocks every request to another server. The only exceptions are the telemetry endpoint and the
 * cloud-backup project, and only in builds configured with them.
 */
export function contentSecurityPolicy(telemetryUrl: string, supabaseUrl = ''): string {
  const allowed = [
    ...(telemetryUrl ? [originOf(telemetryUrl, 'VITE_TELEMETRY_URL')] : []),
    ...(supabaseUrl ? [originOf(supabaseUrl, 'VITE_SUPABASE_URL')] : []),
  ];
  const extraOrigins = allowed.map((o) => ` ${o}`).join('');
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${extraOrigins}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

function copyDir(from: string, to: string): void {
  for (const rel of listFiles(from)) {
    const dest = path.join(to, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(from, rel), dest);
  }
}

/** Photos and sounds: cached as they're used and, a little at a time, in the background. */
const MEDIA = /\.(jpe?g|webp|png|wav|mp3|m4a|ogg|woff2)$/i;

function serviceWorker(core: string[], media: [url: string, hash: string][], version: string): string {
  return `// Generated at build time. Caches the whole app so it works offline (spec rule 10).
// The app itself is cached at once; the photos and sounds (most of the size) as they're played and,
// a few at a time, in the background, so an older phone isn't asked for everything on the first visit.
// Each photo and sound is kept under its own version, so an update only downloads the ones that changed.
const CACHE = 'ksm-${version}';
const MEDIA_CACHE = 'ksm-media-v2';
const SHARED_CACHE = 'ksm-shared';
// The camera's recognition model (18 MB): fetched the first time the camera opens, kept across updates.
const MODEL_CACHE = 'ksm-models-v1';
const CORE = ${JSON.stringify(core)};
const MEDIA = ${JSON.stringify(Object.fromEntries(media))};
// Every phone keeps the small picture of each design, to choose from without a connection.
const LATER = Object.keys(MEDIA).filter((u) => !u.startsWith('./assets/looks/') || u.endsWith('/ui/preview.webp'));
const LOOKS = Object.keys(MEDIA).filter((u) => u.startsWith('./assets/looks/'));
/** Where each photo and sound is kept: its address, with its version. */
const keptAs = new Map(Object.entries(MEDIA).map(([u, v]) => { const href = new URL(u, self.registration.scope).href; return [href, href + '?v=' + v]; }));
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== MEDIA_CACHE && k !== SHARED_CACHE && k !== MODEL_CACHE).map((k) => caches.delete(k))))
      // Photos and sounds that changed or went away.
      .then(() => caches.open(MEDIA_CACHE))
      .then((cache) => cache.keys().then((kept) => { const now = new Set(keptAs.values()); return Promise.all(kept.filter((r) => !now.has(r.url)).map((r) => cache.delete(r))); }))
      .then(() => self.clients.claim()),
  );
});
let warming = null;
/** Fetches the photos and sounds not cached yet, three at a time. */
function warm(look) {
  const list = look ? LOOKS.filter((u) => u.includes('/looks/fonts/') || u.includes('/looks/' + look + '/')) : LATER;
  warming = (warming ?? Promise.resolve()).then(async () => {
    const cache = await caches.open(MEDIA_CACHE);
    const todo = [];
    for (const u of list) if (!(await cache.match(keptAs.get(new URL(u, self.registration.scope).href), { ignoreVary: true }))) todo.push(u);
    const next = async () => {
      for (let u = todo.shift(); u; u = todo.shift()) {
        try {
          const res = await fetch(u, { cache: 'no-cache' });
          if (res.ok) await cache.put(keptAs.get(new URL(u, self.registration.scope).href), res);
        } catch {
          return; // offline: try again next visit
        }
      }
    };
    await Promise.all([next(), next(), next()]);
  });
  return warming;
}
self.addEventListener('message', (event) => {
  if (event.data === 'warm') event.waitUntil(warm());
  else if (event.data && event.data.warmLook) event.waitUntil(warm(event.data.warmLook));
});
/** A voice note shared from WhatsApp: kept for the app to pick up, then open the app on it. */
async function receiveShare(request) {
  const scope = self.registration.scope;
  try {
    const file = (await request.formData()).get('audio');
    if (file) {
      const cache = await caches.open(SHARED_CACHE);
      await cache.put(new URL('shared-voice-note', scope).href, new Response(file, { headers: { 'Content-Type': file.type || 'audio/ogg' } }));
    }
  } catch (e) {
    console.warn('[share] could not read the voice note', e);
  }
  return Response.redirect(new URL('./?shared=voice', scope).href, 303);
}
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method === 'POST' && new URL(request.url).pathname.endsWith('/share-target')) {
    event.respondWith(receiveShare(request));
    return;
  }
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (new URL(request.url).pathname.includes('/models/')) {
    event.respondWith(
      caches.open(MODEL_CACHE).then((cache) =>
        cache.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request).then((res) => (res.ok && event.waitUntil(cache.put(request, res.clone())), res))),
      ),
    );
    return;
  }
  // Everything is stored without its "?…", and looked up the same way: asking the cache to ignore the "?…" itself makes it
  // read through every stored file for each picture (Home took 8 seconds to open offline).
  const plain = new URL(request.url);
  plain.search = '';
  const media = keptAs.get(plain.href);
  event.respondWith(
    caches.match(media ?? plain.href, { ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      if (request.mode === 'navigate') return caches.match('./index.html').then((page) => page || fetch(request));
      return fetch(request).then((res) => {
        if (res.status === 200 && media) {
          const copy = res.clone();
          event.waitUntil(caches.open(MEDIA_CACHE).then((cache) => cache.put(media, copy)));
        }
        return res;
      });
    }),
  );
});
`;
}

/** Only clip files the studio makes: a pack's name or sound, or a game line. */
const STUDIO_PATH = /^(packs\/[a-z0-9-]+\/[a-z0-9_-]+|feedback\/[a-z0-9_-]+)\.wav$/;
const OTHER_AUDIO = ['.mp3', '.m4a', '.ogg', '.opus', '.webm', '.wav'];
const MAX_CLIP_BYTES = 5 * 1024 * 1024;

function fromThisComputer(req: IncomingMessage): boolean {
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
}

function forbid(res: ServerResponse): void {
  res.statusCode = 403;
  res.end('The studio only works from this computer');
}

/** Pixabay's file server: the only place the studio fetches from. */
const PROXY_HOST = 'https://cdn.pixabay.com/';
const BABY_PHOTO_PATH = /^packs\/[a-z0-9-]+\/[a-z0-9_-]+\.jpg$/;

/**
 * Lets the studio trim a candidate sound or crop a candidate photo: the browser can't read another
 * site's file into an editor, so the development server fetches it (from Pixabay's file server only).
 */
async function studioProxy(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (!fromThisComputer(req)) return forbid(res);
  const target = new URL(req.url ?? '', 'http://localhost').searchParams.get('url') ?? '';
  if (!target.startsWith(PROXY_HOST)) {
    res.statusCode = 400;
    res.end('Only Pixabay files');
    return;
  }
  try {
    const upstream = await fetch(target);
    if (!upstream.ok) throw new Error(`${upstream.status}`);
    res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (e) {
    res.statusCode = 502;
    res.end(`Could not fetch: ${String(e)}`);
  }
}

/** Keeps a note of where each approved sound or photo came from (Pixabay asks for no credit, but it's good to know). */
function noteSource(assetsDir: string, rel: string, source: string | null): void {
  if (!source || !/^https:\/\/pixabay\.com\//.test(source)) return;
  const file = path.join(assetsDir, 'licenses', 'sources.csv');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, 'file,source,licence\n');
  fs.appendFileSync(file, `${rel},${source},Pixabay Content License\n`);
}

function readBody(req: IncomingMessage, onDone: (body: Buffer | null) => void): void {
  const chunks: Buffer[] = [];
  let size = 0;
  req.on('data', (chunk: Buffer) => {
    size += chunk.length;
    if (size <= MAX_CLIP_BYTES) chunks.push(chunk);
  });
  req.on('end', () => onDone(size > MAX_CLIP_BYTES ? null : Buffer.concat(chunks)));
}

function backUp(assetsDir: string, backupDir: string, base: string, exts: readonly string[]): void {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  for (const ext of exts) {
    const old = path.join(assetsDir, base + ext);
    if (!fs.existsSync(old)) continue;
    const kept = path.join(backupDir, `${base}${ext}.${stamp}`);
    fs.mkdirSync(path.dirname(kept), { recursive: true });
    fs.renameSync(old, kept);
  }
}

/** An approved baby photo, cropped square in the studio: written as JPEG next to its manifest path. */
function studioSaveImage(req: IncomingMessage, res: ServerResponse, assetsDir: string, backupDir: string): void {
  if (!fromThisComputer(req)) return forbid(res);
  const params = new URL(req.url ?? '', 'http://localhost').searchParams;
  const rel = params.get('path') ?? '';
  if (req.method !== 'POST' || !BABY_PHOTO_PATH.test(rel)) {
    res.statusCode = 400;
    res.end('Not a photo path');
    return;
  }
  readBody(req, (body) => {
    if (!body || body[0] !== 0xff || body[1] !== 0xd8) {
      res.statusCode = 400;
      res.end('Not a JPEG');
      return;
    }
    backUp(assetsDir, backupDir, rel.replace(/\.jpg$/, ''), ['.jpg', '.jpeg', '.png', '.webp']);
    fs.writeFileSync(path.join(assetsDir, rel), body);
    noteSource(assetsDir, rel, params.get('source'));
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ saved: rel }));
  });
}

/**
 * The recording studio's save (development server only). Writes one WAV into public/assets. Only
 * accepted from this computer, never from other devices on the Wi-Fi. A file it replaces (an older
 * recording, or the same clip in another format) is moved to dev-assets/replaced, never deleted.
 */
function studioSave(req: IncomingMessage, res: ServerResponse, assetsDir: string, backupDir: string): void {
  const fail = (status: number, message: string) => {
    res.statusCode = status;
    res.end(message);
  };
  if (!fromThisComputer(req)) return fail(403, 'The studio only saves from this computer');
  if (req.method !== 'POST') return fail(405, 'POST only');
  const params = new URL(req.url ?? '', 'http://localhost').searchParams;
  const rel = params.get('path') ?? '';
  if (!STUDIO_PATH.test(rel)) return fail(400, 'Not a studio clip path');

  readBody(req, (body) => {
    if (!body) return fail(413, 'Clip too long');
    if (body.subarray(0, 4).toString('ascii') !== 'RIFF' || body.subarray(8, 12).toString('ascii') !== 'WAVE') {
      return fail(400, 'Not a WAV file');
    }
    backUp(assetsDir, backupDir, rel.replace(/\.wav$/, ''), OTHER_AUDIO);
    const file = path.join(assetsDir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
    noteSource(assetsDir, rel, params.get('source'));
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ saved: rel }));
  });
}

export function ksmPlugin(opts: Options): Plugin {
  const root = process.cwd();
  const assetsDir = path.join(root, 'public', 'assets');
  const placeholderDir = path.join(root, 'dev-assets', 'placeholders');
  let config: ResolvedConfig;

  return {
    name: 'ksm-assets',

    configResolved(resolved) {
      config = resolved;
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0]);
        if (url === '/__studio/save') {
          studioSave(req, res, assetsDir, path.join(root, 'dev-assets', 'replaced'));
          return;
        }
        if (url === '/__studio/save-image') {
          studioSaveImage(req, res, assetsDir, path.join(root, 'dev-assets', 'replaced'));
          return;
        }
        if (url === '/__studio/candidates') {
          if (!fromThisComputer(req)) return void forbid(res);
          const file = path.join(root, 'dev-assets', 'studio-candidates.json');
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(fs.existsSync(file) ? fs.readFileSync(file) : '{"sounds":{},"photos":{}}');
          return;
        }
        if (url === '/__studio/proxy') {
          void studioProxy(req, res);
          return;
        }
        // Studio recordings are written while the server runs, and left out of the file watcher so
        // saving one doesn't reload the page; serve them here.
        if (req.method === 'GET' && url.startsWith('/assets/') && url.endsWith('.wav')) {
          const file = path.resolve(assetsDir, url.slice('/assets/'.length));
          if (file.startsWith(assetsDir + path.sep) && fs.existsSync(file)) {
            res.setHeader('Content-Type', 'audio/wav');
            res.setHeader('Cache-Control', 'no-store');
            fs.createReadStream(file).pipe(res);
            return;
          }
        }
        if (url === '/assets/packs/index.json') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(buildAssetIndex(assetsDir, opts.allowPlaceholders ? placeholderDir : null)));
          return;
        }
        if (url.startsWith('/placeholders/') && opts.allowPlaceholders) {
          const file = path.resolve(placeholderDir, url.slice('/placeholders/'.length));
          if (!file.startsWith(placeholderDir + path.sep) || !fs.existsSync(file)) {
            res.statusCode = 404;
            res.end();
            return;
          }
          res.setHeader('Content-Type', CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-store');
          fs.createReadStream(file).pipe(res);
          return;
        }
        next();
      });
    },

    transformIndexHtml(html) {
      if (config.command !== 'build') return html;
      const csp = contentSecurityPolicy(opts.telemetryUrl, opts.supabaseUrl);
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`);
    },

    closeBundle() {
      if (config.command !== 'build') return;
      const outDir = path.resolve(config.root, config.build.outDir);
      const index = buildAssetIndex(assetsDir, opts.allowPlaceholders ? placeholderDir : null);
      fs.mkdirSync(path.join(outDir, 'assets', 'packs'), { recursive: true });
      fs.writeFileSync(path.join(outDir, 'assets', 'packs', 'index.json'), JSON.stringify(index));
      if (opts.allowPlaceholders) copyDir(placeholderDir, path.join(outDir, 'placeholders'));
      fs.writeFileSync(
        path.join(outDir, 'build-info.json'),
        JSON.stringify({ mode: config.mode, placeholdersAllowed: opts.allowPlaceholders, ...opts.build }, null, 2),
      );

      // Host config files (_headers, _redirects) aren't served, so they can't be cached.
      const precache = listFiles(outDir).filter(
        (f) => f !== 'sw.js' && f !== 'build-info.json' && !f.startsWith('.well-known/') && !f.startsWith('models/') && !f.split('/').pop()!.startsWith('_'),
      );
      const hash = createHash('sha256');
      const versions = new Map<string, string>();
      for (const f of precache) {
        const bytes = fs.readFileSync(path.join(outDir, f));
        hash.update(f).update(bytes);
        if (MEDIA.test(f)) versions.set(f, createHash('sha256').update(bytes).digest('hex').slice(0, 8));
      }
      const core = ['./', ...precache.filter((f) => !MEDIA.test(f) || f.startsWith('icon')).map((f) => `./${f}`)];
      const media = precache.filter((f) => MEDIA.test(f) && !f.startsWith('icon')).map((f): [string, string] => [`./${f}`, versions.get(f)!]);
      fs.writeFileSync(
        path.join(outDir, 'sw.js'),
        serviceWorker(core, media, hash.digest('hex').slice(0, 12)),
      );
    },
  };
}
