'use strict';
// Zero-dependency web server: static files, JSON API, JSON-file storage.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { runAction, stateFor, HttpError } = require('./workflow');
const { buildSeed } = require('./seed');
const { verifyPassword, migrateUsers, publicUser } = require('./auth');

const ROOT = path.join(__dirname, '..');
loadEnv(path.join(ROOT, '.env'));
const PORT = Number(process.env.PORT) || 3120;
const DATA_DIR = path.resolve(ROOT, process.env.CRM_DATA_DIR || './data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const PUBLIC = path.join(ROOT, 'public');
const UPLOAD_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'application/pdf': '.pdf' };
const MAX_UPLOAD = 5 * 1024 * 1024;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.ico': 'image/x-icon' };

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

function loadDb() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) { const db = buildSeed(); saveDb(db); console.log('No data found – demo data created.'); return db; }
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const done = migrateUsers(db);
  if (done.length) { saveDb(db); for (const d of done) console.log('User accounts updated: ' + d); }
  return db;
}
function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}

function send(res, status, body, type = 'application/json', extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new HttpError(413, 'Request too large.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(new HttpError(400, 'Invalid JSON.')); } });
    req.on('error', reject);
  });
}
function serveFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

// ---------- sign-in sessions (kept in memory: a restart signs everyone out) ----------
const COOKIE = 'cy_sid';
const SESSION_IDLE_MS = 12 * 3600 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000, LOGIN_MAX_FAILS = 8;
const cookieOf = req => (String(req.headers.cookie || '').split(/;\s*/).map(c => c.split('=')).find(([k]) => k === COOKIE) || [])[1] || '';
const isHttps = req => req.headers['x-forwarded-proto'] === 'https';
const sessionCookie = (req, token, maxAge) => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isHttps(req) ? '; Secure' : ''}`;

function createServer(db, persist = saveDb) {
  migrateUsers(db);
  const sessions = new Map();   // token -> { userId (signed in), actAs (switched-to user, testing account only), pwAt, seen }
  const fails = new Map();      // ip|username -> [times of failed sign-ins]
  // a session ends when idle, when the user is deactivated, or when their password or access changes
  const sessionOf = req => {
    const token = cookieOf(req), s = token && sessions.get(token);
    if (!s) return null;
    const u = db.users.find(x => x.id === s.userId);
    if (!u || u.status !== 'Active' || u.pwAt !== s.pwAt || Date.now() - s.seen > SESSION_IDLE_MS) { sessions.delete(token); return null; }
    s.seen = Date.now();
    const act = s.actAs && u.canSwitch ? db.users.find(x => x.id === s.actAs && x.status === 'Active') : null;
    return { s, real: u, user: act || u, switched: !!act };
  };
  // the user every request acts as: the switched-to user while switched, else the signed-in user
  const userOf = req => sessionOf(req)?.user || null;
  const audit = (u, action) => db.audit.push({ at: new Date().toISOString(), by: u.name, userId: u.id, action, ref: u.username, detail: '' });

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = decodeURIComponent(url.pathname);
      // JSON only: together with the SameSite cookie this stops other sites posting actions as a signed-in user
      if (p.startsWith('/api/') && req.method === 'POST' && !/^application\/json\b/i.test(req.headers['content-type'] || '')) {
        if (p !== '/api/login' && !userOf(req)) throw new HttpError(401, 'Please sign in.');
        throw new HttpError(415, 'Requests must be JSON.');
      }
      if (p === '/api/login' && req.method === 'POST') {
        const body = await readBody(req, 4 * 1024);
        const username = String(body.username || '').trim().toLowerCase();
        const key = `${req.socket.remoteAddress}|${username}`, now = Date.now();
        const recent = (fails.get(key) || []).filter(t => now - t < LOGIN_WINDOW_MS);
        if (recent.length >= LOGIN_MAX_FAILS) throw new HttpError(429, 'Too many failed sign-ins. Wait 15 minutes and try again.');
        const u = db.users.find(x => x.username === username);
        if (!u || !verifyPassword(String(body.password || ''), u.passwordHash)) { fails.set(key, [...recent, now]); throw new HttpError(401, 'Username or password is not correct.'); }
        if (u.status !== 'Active') throw new HttpError(403, 'This account is inactive. Ask the Super Admin.');
        fails.delete(key);
        const token = crypto.randomBytes(32).toString('hex');
        sessions.set(token, { userId: u.id, pwAt: u.pwAt, seen: now });
        audit(u, 'Signed in'); persist(db);
        return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': sessionCookie(req, token, SESSION_IDLE_MS / 1000) });
      }
      if (p === '/api/logout' && req.method === 'POST') {
        sessions.delete(cookieOf(req));
        return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': sessionCookie(req, '', 0) });
      }
      if (p === '/api/state' && req.method === 'GET') {
        const ses = sessionOf(req); if (!ses) throw new HttpError(401, 'Please sign in.');
        const st = stateFor(db, ses.user);
        // the testing account can switch to any active user and back
        if (ses.real.canSwitch) st.switcher = { real: publicUser(ses.real), switched: ses.switched,
          users: db.users.filter(u => u.status === 'Active').map(u => ({ id: u.id, username: u.username, name: u.name, role: u.role, branchId: u.branchId })) };
        return send(res, 200, st);
      }
      if (p === '/api/switch' && req.method === 'POST') {
        const ses = sessionOf(req); if (!ses) throw new HttpError(401, 'Please sign in.');
        if (!ses.real.canSwitch) throw new HttpError(403, 'Only the testing account can switch user.');
        const body = await readBody(req, 4 * 1024);
        const to = db.users.find(u => u.id === String(body.userId || ''));
        if (!to || to.status !== 'Active') throw new HttpError(404, 'User not found or inactive.');
        ses.s.actAs = to.id === ses.real.id ? '' : to.id;
        db.audit.push({ at: new Date().toISOString(), by: ses.real.name, userId: ses.real.id, action: ses.s.actAs ? 'Switched user' : 'Switched back', ref: to.username, detail: '' });
        persist(db);
        return send(res, 200, { ok: true });
      }
      if (p.startsWith('/api/action/') && req.method === 'POST') {
        const ses = sessionOf(req), user = ses?.user || null;
        if (ses?.switched && /^user\.changePassword$/.test(p.slice('/api/action/'.length))) throw new HttpError(403, 'Switch back to your own account to change your password.');
        const payload = await readBody(req, 256 * 1024);
        const result = runAction(db, user, p.slice('/api/action/'.length), payload);
        // own password changed: keep this session, other sessions of the user end
        if (p.endsWith('/user.changePassword')) ses.s.pwAt = user.pwAt;
        persist(db);
        return send(res, 200, { ok: true, result });
      }
      if (p === '/api/upload' && req.method === 'POST') {
        if (!userOf(req)) throw new HttpError(401, 'Please sign in.');
        const body = await readBody(req, MAX_UPLOAD * 1.4);
        const m = String(body.dataUrl || '').match(/^data:([\w/+.-]+);base64,(.+)$/);
        if (!m || !UPLOAD_TYPES[m[1]]) throw new HttpError(400, 'Only JPG, PNG, WebP images or PDF files can be uploaded.');
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length > MAX_UPLOAD) throw new HttpError(413, 'File is larger than 5 MB.');
        const name = crypto.randomUUID() + UPLOAD_TYPES[m[1]];
        fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
        return send(res, 200, { ok: true, url: '/uploads/' + name });
      }
      if (p.startsWith('/api/')) throw new HttpError(404, 'Not found.');
      if (p.startsWith('/uploads/')) {
        if (!userOf(req)) return send(res, 401, 'Please sign in.', 'text/plain');
        const f = path.join(UPLOAD_DIR, path.basename(p));
        return serveFile(res, f);
      }
      const f = path.normalize(path.join(PUBLIC, p === '/' ? 'index.html' : p));
      if (!f.startsWith(PUBLIC)) return send(res, 403, 'Forbidden', 'text/plain');
      return serveFile(res, f);
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      send(res, status, { ok: false, error: status === 500 ? 'Unexpected server error.' : e.message });
    }
  });
}

if (require.main === module) {
  const db = loadDb();
  createServer(db).listen(PORT, () => console.log(`Chan Yew ERP running at http://localhost:${PORT} – sign in as weiwen, superadmin, sgadmin / kladmin / bkkadmin or sg1–6, kl1–6, bkk1–6`));
}

module.exports = { createServer, DB_FILE, DATA_DIR, saveDb };
