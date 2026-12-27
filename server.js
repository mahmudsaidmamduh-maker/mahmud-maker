import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const STATIC = {
  '/': ['index.html', 'text/html'],
  '/admin': ['admin.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/common.js': ['common.js', 'text/javascript'],
  '/app.js': ['app.js', 'text/javascript'],
  '/admin.js': ['admin.js', 'text/javascript'],
};
for (const f of fs.readdirSync(path.join(PUBLIC, 'img'))) STATIC['/img/' + f] = ['img/' + f, 'image/jpeg'];
const STATUSES = ['baru', 'disahkan', 'selesai', 'batal'];
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (message) => new HttpError(400, message);

function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  // Semua nilai wang disimpan dalam sen (integer).
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT NOT NULL,
      price INTEGER, active INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL,
      event_type TEXT NOT NULL, event_date TEXT NOT NULL, event_time TEXT NOT NULL,
      location TEXT NOT NULL, package_name TEXT NOT NULL, notes TEXT NOT NULL,
      price INTEGER, paid INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'baru',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  `);
  if (!db.prepare("SELECT 1 FROM settings WHERE key = 'name'").get()) {
    const set = db.prepare('INSERT INTO settings VALUES (?, ?)');
    set.run('name', 'Firqah Ahmadi');
    set.run('about', 'Kumpulan qasidah dan alunan selawat kontemporari-tradisional untuk majlis anda.');
    set.run('whatsapp', '60134167565');
    set.run('contact', 'Encik Irfan');
    set.run('pa_system', ['4 speaker', '7 mic', '1 mixer', 'Roland HandSonic',
      'Traditional percussion (darbuka / tar frame drum / riq)', '8 mic stand', '2 speaker stand'].join('\n'));
    const add = db.prepare('INSERT INTO packages (name, description, price) VALUES (?, ?, ?)');
    const items = (duration) => ['Full instruments', '6-7 members', 'PA System included', `${duration} performance`].join('\n');
    add.run('Package A', items('2 hours'), 260000);
    add.run('Package B', items('1.5 hours'), 220000);
    add.run('Package C', items('1 hour'), 180000);
    add.run('Package Aqiqah', items('1 hour'), 150000);
  }
  return db;
}

function text(value, label, max, required = true) {
  const s = value == null ? '' : typeof value === 'string' ? value.trim() : null;
  if (s === null) throw bad(`${label} tidak sah.`);
  if (required && !s) throw bad(`Sila isi ${label.toLowerCase()}.`);
  if (s.length > max) throw bad(`${label} terlalu panjang.`);
  return s;
}
function money(value, label) {
  if (value === null || value === undefined) return null;
  if (!Number.isSafeInteger(value) || value < 0 || value > 1e10) throw bad(`${label} tidak sah.`);
  return value;
}
// Terima 012-345 6789, +60 12..., 6012...; simpan sebagai 60123456789.
function phone(value, label) {
  let d = text(value, label, 30).replace(/[\s()+-]/g, '');
  if (d.startsWith('0')) d = '6' + d;
  if (!/^[1-9]\d{8,14}$/.test(d)) throw bad(`${label} tidak sah.`);
  return d;
}
function eventDate(value) {
  const s = text(value, 'Tarikh majlis', 10);
  const d = new Date(s + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(d) || d.toISOString().slice(0, 10) !== s) throw bad('Tarikh majlis tidak sah.');
  return s;
}
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());

function bookingFields(b) {
  const time = text(b.event_time, 'Masa', 5, false);
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw bad('Masa tidak sah.');
  return [
    text(b.name, 'Nama', 100), phone(b.phone, 'Nombor telefon'),
    text(b.event_type, 'Jenis majlis', 100), eventDate(b.event_date), time,
    text(b.location, 'Lokasi', 300), text(b.notes, 'Catatan', 1000, false),
  ];
}

function limiter(max, windowMs) {
  const hits = new Map();
  return {
    check(key) {
      const now = Date.now();
      for (const [k, v] of hits) if (v.until <= now) hits.delete(k);
      if ((hits.get(key)?.count ?? 0) >= max) throw new HttpError(429, 'Terlalu banyak cubaan. Sila cuba sebentar lagi.');
    },
    add(key) {
      const v = hits.get(key) ?? { count: 0, until: Date.now() + windowMs };
      v.count++;
      hits.set(key, v);
    },
  };
}

async function readJson(req) {
  if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new HttpError(415, 'Format tidak disokong.');
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 20000) throw new HttpError(413, 'Data terlalu besar.');
    chunks.push(c);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { throw bad('Data tidak sah.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Data tidak sah.');
  return body;
}

export function createApp({ dbFile, password, trustProxy = false, secureCookie = false }) {
  if (!password || password.length < 10) throw new Error('ADMIN_PASSWORD mesti ditetapkan, sekurang-kurangnya 10 aksara.');
  const db = openDb(dbFile);
  const sessions = new Map();
  const loginLimit = limiter(8, 15 * 60 * 1000);
  const bookingLimit = limiter(10, 60 * 60 * 1000);
  const hash = (s) => crypto.createHash('sha256').update(s).digest();
  const settings = () => Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map((r) => [r.key, r.value]));
  const cookie = (token, age) =>
    `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secureCookie ? '; Secure' : ''}`;
  const tokenOf = (req) => /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];
  const ipOf = (req) =>
    (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;

  async function api(req, res, route) {
    if (route === 'GET /api/site') {
      return {
        settings: settings(), today: today(),
        packages: db.prepare('SELECT id, name, description, price FROM packages WHERE active = 1 ORDER BY id').all(),
      };
    }
    if (route === 'POST /api/bookings') {
      const ip = ipOf(req);
      bookingLimit.check(ip);
      const b = await readJson(req);
      const f = bookingFields(b);
      if (f[3] < today()) throw bad('Tarikh majlis sudah berlalu.');
      const pkg = db.prepare('SELECT name, price FROM packages WHERE id = ? AND active = 1').get(Number(b.package_id) || 0);
      if (!pkg) throw bad('Sila pilih pakej.');
      bookingLimit.add(ip);
      const r = db.prepare(`INSERT INTO bookings
        (name, phone, event_type, event_date, event_time, location, notes, package_name, price)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(...f, pkg.name, pkg.price);
      return { id: Number(r.lastInsertRowid) };
    }
    if (route === 'POST /api/login') {
      const ip = ipOf(req);
      loginLimit.check(ip);
      const b = await readJson(req);
      if (typeof b.password !== 'string' || !crypto.timingSafeEqual(hash(b.password), hash(password))) {
        loginLimit.add(ip);
        throw new HttpError(401, 'Kata laluan salah.');
      }
      for (const [k, exp] of sessions) if (exp <= Date.now()) sessions.delete(k);
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, Date.now() + SESSION_MS);
      res.setHeader('Set-Cookie', cookie(token, SESSION_MS / 1000));
      return { ok: true };
    }

    if (!route.includes(' /api/admin/')) throw new HttpError(404, 'Tidak dijumpai.');
    const token = tokenOf(req);
    if (!token || !(sessions.get(token) > Date.now())) throw new HttpError(401, 'Sila log masuk.');

    if (route === 'GET /api/admin/data') {
      return {
        settings: settings(), today: today(),
        packages: db.prepare('SELECT * FROM packages ORDER BY id').all(),
        bookings: db.prepare('SELECT * FROM bookings ORDER BY event_date, event_time, id').all(),
      };
    }
    if (route === 'POST /api/admin/logout') {
      sessions.delete(token);
      res.setHeader('Set-Cookie', cookie('', 0));
      return { ok: true };
    }
    if (route === 'PUT /api/admin/settings') {
      const b = await readJson(req);
      const values = {
        name: text(b.name, 'Nama kumpulan', 80), about: text(b.about, 'Penerangan', 400, false),
        contact: text(b.contact, 'Nama untuk dihubungi', 80, false),
        pa_system: text(b.pa_system, 'Senarai PA System', 1000, false),
        whatsapp: b.whatsapp ? phone(b.whatsapp, 'Nombor WhatsApp') : '',
      };
      for (const [k, v] of Object.entries(values)) db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(v, k);
      return { ok: true };
    }

    const m = /^(POST|PUT|DELETE) \/api\/admin\/(packages|bookings)(?:\/(\d+))?$/.exec(route);
    if (!m || (m[1] === 'POST') === Boolean(m[3])) throw new HttpError(404, 'Tidak dijumpai.');
    const [, method, table, id] = m;
    let r;
    if (method === 'DELETE') {
      r = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
    } else {
      const b = await readJson(req);
      let cols, vals;
      if (table === 'packages') {
        cols = ['name', 'description', 'price', 'active'];
        vals = [text(b.name, 'Nama pakej', 100), text(b.description, 'Penerangan', 500, false), money(b.price, 'Harga'), b.active ? 1 : 0];
      } else {
        if (!STATUSES.includes(b.status)) throw bad('Status tidak sah.');
        cols = ['name', 'phone', 'event_type', 'event_date', 'event_time', 'location', 'notes', 'package_name', 'price', 'paid', 'status'];
        vals = [...bookingFields(b), text(b.package_name, 'Pakej', 100, false), money(b.price, 'Harga'), money(b.paid, 'Jumlah dibayar') ?? 0, b.status];
      }
      r = method === 'POST'
        ? db.prepare(`INSERT INTO ${table} (${cols}) VALUES (${cols.map(() => '?')})`).run(...vals)
        : db.prepare(`UPDATE ${table} SET ${cols.map((c) => c + ' = ?')} WHERE id = ?`).run(...vals, id);
    }
    if (!r.changes) throw new HttpError(404, 'Rekod tidak dijumpai.');
    return { ok: true };
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const pathname = req.url.split('?')[0];
    try {
      if (pathname.startsWith('/api/')) {
        const data = await api(req, res, `${req.method} ${pathname}`);
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify(data));
      }
      const file = Object.hasOwn(STATIC, pathname) && STATIC[pathname];
      if (!file || !['GET', 'HEAD'].includes(req.method)) throw new HttpError(404, 'Halaman tidak dijumpai.');
      const body = fs.readFileSync(path.join(PUBLIC, file[0]));
      res.writeHead(200, { 'Content-Type': file[1].startsWith('text/') ? file[1] + '; charset=utf-8' : file[1], 'Cache-Control': 'no-cache' });
      res.end(body);
    } catch (e) {
      if (!e.status) console.error(e);
      if (e.status === 413) res.setHeader('Connection', 'close');
      res.writeHead(e.status ?? 500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: e.status ? e.message : 'Ralat pelayan. Sila cuba lagi.' }));
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  try {
    const port = Number(env.PORT) || 3000;
    createApp({
      dbFile: env.DB_FILE || path.join(PUBLIC, '../data/qasidah.db'),
      password: env.ADMIN_PASSWORD,
      trustProxy: env.TRUST_PROXY === '1',
      secureCookie: env.SECURE_COOKIE === '1',
    }).listen(port, () => console.log(`Laman web: http://localhost:${port}  |  Admin: http://localhost:${port}/admin`));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
