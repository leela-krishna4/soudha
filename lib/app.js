'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');

try {
  fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  });
} catch (e) {}

const PUBLIC = path.join(ROOT, 'public');
const DATA = path.resolve(ROOT, process.env.DATA_DIR || 'data');
const DB_FILE = path.join(DATA, 'registrations.json');
const LOG_FILE = path.join(DATA, 'registrations.log.jsonl');
const PORT = +process.env.PORT || 3000;
const UPI_ID = process.env.UPI_ID || '';
const UPI_NAME = process.env.UPI_NAME || 'Soudha’26 JNTUK';
const ON_VERCEL = !!process.env.VERCEL;
const TRUST_PROXY = ON_VERCEL || process.env.TRUST_PROXY === '1';
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const REMOTE = !!(REDIS_URL && REDIS_TOKEN);
const K = (process.env.REDIS_PREFIX || 'soudha26') + ':';
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TG_CHAT = process.env.TELEGRAM_CHAT_ID || '';
const WEBHOOK = process.env.WEBHOOK_URL || '';
const SITE = require('../public/js/data.js');
const ITEMS = SITE.events.concat(SITE.workshops);
const FEES = SITE.fees;
const STATUSES = ['AWAITING_PAYMENT', 'PAYMENT_SUBMITTED', 'VERIFIED', 'REJECTED'];

let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
let db = { seq: 0, regs: [] };

async function redis(...cmd) {
  const r = await fetch(REDIS_URL, { method: 'POST', headers: { authorization: 'Bearer ' + REDIS_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(cmd.map(String)) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.error) throw new Error('Database error: ' + ((j && j.error) || r.status));
  return j.result;
}

if (!REMOTE && !ON_VERCEL) {
  fs.mkdirSync(DATA, { recursive: true });
}
if (!ADMIN_PASSWORD && !ON_VERCEL) {
  fs.mkdirSync(DATA, { recursive: true });
  const pf = path.join(DATA, 'admin-password.txt');
  try { ADMIN_PASSWORD = fs.readFileSync(pf, 'utf8').trim(); } catch (e) {}
  if (!ADMIN_PASSWORD) {
    ADMIN_PASSWORD = crypto.randomBytes(9).toString('base64url');
    fs.writeFileSync(pf, ADMIN_PASSWORD + '\n', { mode: 0o600 });
  }
}
if (!REMOTE && !ON_VERCEL) {
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    fs.copyFileSync(DB_FILE, path.join(DATA, 'registrations.backup.json'));
  } catch (e) {
    if (e.code !== 'ENOENT') {
      console.error('Cannot read ' + DB_FILE + ': ' + e.message + '\nFix or move the file, then restart. Nothing was overwritten.');
      process.exit(1);
    }
  }
}

async function load() {
  if (!REMOTE) return;
  const raw = await redis('GET', K + 'db');
  db = raw ? JSON.parse(raw) : { seq: 0, regs: [] };
}
async function persist() {
  if (REMOTE) return void await redis('SET', K + 'db', JSON.stringify(db));
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}
async function logEvent(type, reg) {
  const line = JSON.stringify({ at: new Date().toISOString(), type, reg });
  if (REMOTE) await redis('RPUSH', K + 'log', line).catch(e => console.error(e.message));
  else fs.appendFile(LOG_FILE, line + '\n', () => {});
}
async function locked(work) {
  if (!REMOTE) return work();
  const mine = crypto.randomBytes(12).toString('hex');
  for (let i = 0; i < 80; i++) {
    if (await redis('SET', K + 'lock', mine, 'NX', 'PX', 10000) === 'OK') {
      try { await load(); return await work(); }
      finally { await redis('EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0", 1, K + 'lock', mine).catch(e => console.error(e.message)); }
    }
    await new Promise(r => setTimeout(r, 60 + Math.random() * 90));
  }
  fail(503, 'The server is busy. Please try again.');
}

const now = () => new Date().toISOString();
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const digits = s => String(s == null ? '' : s).replace(/\D/g, '');
const fail = (code, message) => { throw Object.assign(new Error(message), { code }); };

const hits = new Map();
async function limit(ip, key, max, windowMs) {
  const k = key + ':' + ip;
  let count;
  if (REMOTE) {
    const rk = K + 'rl:' + k;
    count = await redis('INCR', rk);
    if (count === 1) await redis('PEXPIRE', rk, windowMs);
  } else {
    const t = Date.now(), arr = (hits.get(k) || []).filter(x => t - x < windowMs);
    arr.push(t); hits.set(k, arr);
    count = arr.length;
  }
  if (count > max) fail(429, 'Too many attempts. Please try again in a few minutes.');
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRegId() {
  db.seq++;
  const rnd = [0, 1, 2].map(() => ALPHA[crypto.randomInt(ALPHA.length)]).join('');
  return 'SDH26-' + String(db.seq).padStart(4, '0') + rnd;
}

function upiLink(reg) {
  const q = { pn: UPI_NAME, am: String(reg.amount), cu: 'INR', tn: 'Soudha’26 ' + reg.id };
  return 'upi://pay?pa=' + UPI_ID + '&' + Object.entries(q).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
}

const publicReg = r => ({
  id: r.id, name: r.name, college: r.college, phone: r.phone, email: r.email, year: r.year, roll: r.roll,
  events: r.events.map(id => { const it = ITEMS.find(x => x.id === id); return { id, name: it ? it.name : id, cat: it ? it.cat : '' }; }),
  stay: r.stay, food: r.food, foodDay: r.foodDay, amount: r.amount, status: r.status,
  utr: r.utr ? r.utr.slice(0, 4) + '••••' + r.utr.slice(-2) : '', note: r.note || '',
  createdAt: r.createdAt, paidAt: r.paidAt || null, verifiedAt: r.verifiedAt || null, checkedIn: !!r.checkedIn
});
const adminReg = r => Object.assign(publicReg(r), { utr: r.utr || '', token: r.token, checkedInAt: r.checkedInAt || null });

async function notify(type, reg, text) {
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(4000) }).catch(e => console.error('notify:', e.message));
  const jobs = [];
  if (TG_TOKEN && TG_CHAT && text) jobs.push(post('https://api.telegram.org/bot' + TG_TOKEN + '/sendMessage', { chat_id: TG_CHAT, text }));
  if (WEBHOOK) jobs.push(post(WEBHOOK, { type, registration: Object.assign({}, reg, { token: undefined }) }));
  await Promise.all(jobs);
}

const sessions = new Map();
const bearer = req => (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
const sessionKey = t => K + 'sess:' + sha(t + ADMIN_PASSWORD).toString('hex');
async function startSession() {
  const t = crypto.randomBytes(24).toString('hex');
  if (REMOTE) await redis('SET', sessionKey(t), '1', 'EX', 43200);
  else sessions.set(t, Date.now() + 12 * 3600e3);
  return t;
}
async function isAdmin(req) {
  const t = bearer(req);
  if (!/^[a-f0-9]{48}$/.test(t)) return false;
  if (REMOTE) return await redis('GET', sessionKey(t)) === '1';
  return (sessions.get(t) || 0) > Date.now();
}
async function endSession(req) {
  if (REMOTE) await redis('DEL', sessionKey(bearer(req)));
  else sessions.delete(bearer(req));
}

function send(res, code, body) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let pre;
    try { pre = req.body; } catch (e) { return reject(Object.assign(new Error('Bad request.'), { code: 400 })); }
    if (pre !== undefined) {
      try {
        const text = Buffer.isBuffer(pre) ? pre.toString('utf8') : typeof pre === 'string' ? pre : JSON.stringify(pre);
        if (text.length > 20000) return reject(Object.assign(new Error('Request too large.'), { code: 413 }));
        const j = text ? JSON.parse(text) : {};
        return resolve(j && typeof j === 'object' ? j : {});
      } catch (e) { return reject(Object.assign(new Error('Bad request.'), { code: 400 })); }
    }
    let n = 0; const chunks = [];
    req.on('data', c => { n += c.length; if (n > 20000) { reject(Object.assign(new Error('Request too large.'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      try { const j = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}; resolve(j && typeof j === 'object' ? j : {}); }
      catch (e) { reject(Object.assign(new Error('Bad request.'), { code: 400 })); }
    });
    req.on('error', reject);
  });
}

function stats() {
  const by = s => db.regs.filter(r => r.status === s), ok = by('VERIFIED'), sub = by('PAYMENT_SUBMITTED');
  const sum = a => a.reduce((t, r) => t + r.amount, 0);
  return {
    total: db.regs.length, awaiting: by('AWAITING_PAYMENT').length, submitted: sub.length, verified: ok.length, rejected: by('REJECTED').length,
    checkedIn: db.regs.filter(r => r.checkedIn).length, revenue: sum(ok), pending: sum(sub),
    stay: ok.filter(r => r.stay).length, food1: ok.filter(r => r.food === 1 && r.foodDay === 1).length,
    food2: ok.filter(r => r.food === 1 && r.foodDay === 2).length, foodBoth: ok.filter(r => r.food === 2).length
  };
}

function csv(eventId) {
  const cols = ['id', 'status', 'name', 'phone', 'email', 'college', 'year', 'roll', 'events', 'stay', 'food', 'foodDay', 'amount', 'utr', 'createdAt', 'paidAt', 'verifiedAt', 'checkedIn', 'note'];
  const q = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const rows = db.regs.filter(r => !eventId || r.events.includes(eventId));
  return '﻿' + [cols.join(',')].concat(rows.map(r => cols.map(c => q(c === 'events' ? r.events.join(' | ') : r[c])).join(','))).join('\r\n');
}

async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  const forwarded = TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  const ip = (ON_VERCEL && req.headers['x-real-ip']) || forwarded || (req.socket && req.socket.remoteAddress) || 'x';

  if (ON_VERCEL && !REMOTE) fail(503, 'Database is not connected. Add Upstash Redis in Vercel, then redeploy.');
  if (ON_VERCEL && ADMIN_PASSWORD.length < 10) fail(503, 'Set ADMIN_PASSWORD (at least 10 characters) in Vercel, then redeploy.');

  if (p === '/api/config' && m === 'GET') return send(res, 200, { upiConfigured: !!UPI_ID, upiId: UPI_ID, upiName: UPI_NAME, fees: FEES });

  if (p === '/api/register' && m === 'POST') {
    await limit(ip, 'reg', 200, 3600e3);
    const b = await readBody(req);
    const name = clean(b.name, 80), college = clean(b.college, 120), email = clean(b.email, 120).toLowerCase(), phone = digits(b.phone).slice(-10);
    const year = clean(b.year, 20), roll = clean(b.roll, 30);
    if (name.length < 2) fail(400, 'Please enter your full name.');
    if (!/^[6-9]\d{9}$/.test(phone)) fail(400, 'Enter a valid 10-digit mobile number.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail(400, 'Enter a valid email address.');
    if (college.length < 2) fail(400, 'Please enter your college name.');
    const events = [...new Set(Array.isArray(b.events) ? b.events.map(String) : [])].filter(id => ITEMS.some(x => x.id === id));
    if (!events.length) fail(400, 'Pick at least one event or workshop.');
    const food = [0, 1, 2].includes(+b.food) ? +b.food : 0, stay = !!b.stay, foodDay = +b.foodDay === 2 ? 2 : 1;
    const amount = FEES.base + events.reduce((t, id) => t + (ITEMS.find(x => x.id === id).fee || 0), 0) + (stay ? FEES.stay : 0) + (food ? FEES.food[food] : 0);
    const reg = await locked(async () => {
      if (db.regs.some(r => r.phone === phone && (r.status === 'PAYMENT_SUBMITTED' || r.status === 'VERIFIED'))) fail(409, 'This phone number is already registered. Use "Find my ID card" or contact the helpdesk.');
      const details = { name, college, email, phone, year, roll, events, stay, food, foodDay, amount };
      let reg = db.regs.find(r => r.phone === phone && r.email === email && r.status === 'AWAITING_PAYMENT');
      if (reg) Object.assign(reg, details, { updatedAt: now() });
      else {
        reg = Object.assign({ id: newRegId(), token: crypto.randomBytes(16).toString('hex') }, details, { status: 'AWAITING_PAYMENT', utr: '', note: '', createdAt: now() });
        db.regs.push(reg);
      }
      await persist();
      return reg;
    });
    await logEvent('created', reg); await notify('created', reg);
    return send(res, 201, { id: reg.id, token: reg.token, amount, upi: UPI_ID ? upiLink(reg) : '', upiId: UPI_ID, upiName: UPI_NAME });
  }

  if (p === '/api/pay' && m === 'POST') {
    await limit(ip, 'pay', 300, 3600e3);
    const b = await readBody(req);
    const done = await locked(async () => {
      const reg = db.regs.find(r => r.id === clean(b.id, 40));
      if (!reg || !safeEq(reg.token, clean(b.token, 64))) fail(404, 'Registration not found.');
      if (reg.status === 'VERIFIED') return { reg, fresh: false };
      const utr = digits(b.utr);
      if (utr.length !== 12) fail(400, 'UTR / transaction ID must be exactly 12 digits.');
      if (db.regs.some(r => r.utr === utr && r.id !== reg.id && r.status !== 'REJECTED')) fail(409, 'This UTR was already used for another registration. Check the number or contact the helpdesk.');
      Object.assign(reg, { utr, status: 'PAYMENT_SUBMITTED', paidAt: now(), note: '' });
      await persist();
      return { reg, fresh: true };
    });
    const reg = done.reg;
    if (done.fresh) {
      await logEvent('payment_submitted', reg);
      await notify('payment_submitted', reg, ['New Soudha’26 payment', reg.id, reg.name + ' · ' + reg.phone, reg.college, 'Amount: Rs ' + reg.amount + ' · UTR ' + reg.utr, 'Events: ' + reg.events.join(', ')].join('\n'));
    }
    return send(res, 200, { reg: publicReg(reg) });
  }

  if (p === '/api/ticket' && m === 'GET') {
    await limit(ip, 'ticket', 3000, 3600e3);
    await load();
    const reg = db.regs.find(r => r.id === (url.searchParams.get('id') || ''));
    if (!reg || !safeEq(reg.token, url.searchParams.get('t') || '')) fail(404, 'ID card not found.');
    const due = reg.status === 'AWAITING_PAYMENT' || reg.status === 'REJECTED';
    return send(res, 200, { reg: publicReg(reg), upi: due && UPI_ID ? upiLink(reg) : '', upiId: UPI_ID });
  }

  if (p === '/api/lookup' && m === 'POST') {
    await limit(ip, 'lookup', 60, 3600e3);
    const b = await readBody(req), id = clean(b.id, 40).toUpperCase(), phone = digits(b.phone).slice(-10);
    await load();
    const reg = db.regs.find(r => r.id === id && r.phone === phone);
    if (!reg) fail(404, 'No registration matches that number and phone.');
    return send(res, 200, { id: reg.id, token: reg.token });
  }

  if (p === '/api/admin/login' && m === 'POST') {
    await limit(ip, 'login', 10, 900e3);
    const b = await readBody(req);
    if (!safeEq(String(b.password || ''), ADMIN_PASSWORD)) fail(401, 'Wrong password.');
    return send(res, 200, { key: await startSession() });
  }

  if (p.startsWith('/api/admin/')) {
    if (!await isAdmin(req)) fail(401, 'Please sign in again.');
    if (p === '/api/admin/list' && m === 'GET') {
      await load();
      return send(res, 200, { rows: db.regs.map(adminReg).reverse(), stats: stats() });
    }
    if (p === '/api/admin/logout' && m === 'POST') {
      await endSession(req);
      return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/status' && m === 'POST') {
      const b = await readBody(req);
      if (!STATUSES.includes(b.status)) fail(400, 'Bad status.');
      const reg = await locked(async () => {
        const reg = db.regs.find(r => r.id === clean(b.id, 40));
        if (!reg) fail(404, 'Not found.');
        reg.status = b.status;
        reg.note = clean(b.note, 200);
        reg.verifiedAt = b.status === 'VERIFIED' ? now() : null;
        if (b.status === 'AWAITING_PAYMENT') { reg.utr = ''; reg.paidAt = null; }
        if (b.status !== 'VERIFIED') { reg.checkedIn = false; reg.checkedInAt = null; }
        await persist();
        return reg;
      });
      await logEvent('status:' + b.status, reg); await notify('status:' + b.status, reg);
      return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/checkin' && m === 'POST') {
      const b = await readBody(req), id = clean(b.id, 40).toUpperCase();
      const done = await locked(async () => {
        const reg = db.regs.find(r => r.id === id);
        if (!reg) fail(404, 'No such registration number.');
        if (reg.status !== 'VERIFIED') fail(409, reg.name + ': payment is not verified yet.');
        const already = !!reg.checkedIn;
        if (!already) { reg.checkedIn = true; reg.checkedInAt = now(); await persist(); }
        return { already, reg };
      });
      if (!done.already) await logEvent('checkin', done.reg);
      return send(res, 200, { already: done.already, reg: adminReg(done.reg) });
    }
    if (p === '/api/admin/export.csv' && m === 'GET') {
      await load();
      res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="soudha26-registrations.csv"', 'cache-control': 'no-store' });
      return res.end(csv(url.searchParams.get('event') || ''));
    }
  }
  fail(404, 'Not found.');
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' };

function serveStatic(req, res, url) {
  let p;
  try { p = decodeURIComponent(url.pathname); } catch (e) { fail(400, 'Bad request.'); }
  if (p.includes('\0') || p.split('/').some(s => s.startsWith('.'))) return notFound(res);
  if (p.endsWith('/')) p += 'index.html';
  if (p === '/admin') p = '/admin.html';
  const file = path.join(PUBLIC, p);
  if (!file.startsWith(PUBLIC + path.sep)) return notFound(res);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return notFound(res);
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': ext === '.html' || ext === '.js' || ext === '.css' ? 'no-cache' : 'public, max-age=3600' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
function notFound(res) {
  res.writeHead(404, { 'content-type': MIME['.html'] });
  fs.createReadStream(path.join(PUBLIC, '404.html')).pipe(res);
}

async function handle(req, res) {
  try {
    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('referrer-policy', 'same-origin');
    res.setHeader('x-frame-options', 'SAMEORIGIN');
    const url = new URL('http://x' + req.url);
    const sub = url.searchParams.get('__path');
    if (sub !== null) { url.pathname = '/api/' + sub; url.searchParams.delete('__path'); }
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return serveStatic(req, res, url);
  } catch (e) {
    const code = typeof e.code === 'number' ? e.code : 500;
    if (code === 500) console.error(e);
    if (!res.headersSent) send(res, code, { error: code === 500 ? 'Server error.' : e.message });
  }
}

function banner() {
  console.log('\nSoudha’26 running at http://localhost:' + PORT);
  console.log('Admin           : http://localhost:' + PORT + '/admin.html');
  console.log('Admin password  : ' + (process.env.ADMIN_PASSWORD ? '(from ADMIN_PASSWORD)' : ADMIN_PASSWORD + '  (saved in data/admin-password.txt)'));
  console.log('UPI ID          : ' + (UPI_ID || 'NOT SET - payments run in demo mode'));
  console.log('Storage         : ' + (REMOTE ? 'Redis' : DATA));
  console.log('Telegram alerts : ' + (TG_TOKEN && TG_CHAT ? 'on' : 'off') + ' | Webhook: ' + (WEBHOOK ? 'on' : 'off') + '\n');
}

module.exports = { handle, banner, PORT };
