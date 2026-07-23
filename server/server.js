require('dotenv').config();

const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const SEAT_LIMIT = 100;
// Starting social-proof number from the original mock design (73/100 already "taken").
// Real signups are added on top of this offset, capped at SEAT_LIMIT.
const SEED_OFFSET = 73;

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL. Set it to your Postgres connection string (see .env.example).');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

async function getCounts() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM waitlist');
  const real = rows[0].n;
  const count = Math.min(SEED_OFFSET + real, SEAT_LIMIT);
  return { count, limit: SEAT_LIMIT, left: Math.max(SEAT_LIMIT - count, 0) };
}

const app = express();
// Render's edge adds its own proxy hop(s) in front of the app. Trusting only
// one hop picked an unstable intermediate address that changed per request,
// which silently defeated per-IP rate limiting. Trusting the full chain and
// reading the leftmost (original client) address in X-Forwarded-For fixes it.
app.set('trust proxy', true);
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const countLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false
});

const joinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'too_many_requests' }
});

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false
});

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  // timingSafeEqual throws on length mismatch, so pad instead of short-circuiting
  // on length (which would itself leak length via timing).
  const maxLen = Math.max(bufA.length, bufB.length, 1);
  const paddedA = Buffer.alloc(maxLen);
  const paddedB = Buffer.alloc(maxLen);
  bufA.copy(paddedA);
  bufB.copy(paddedB);
  return crypto.timingSafeEqual(paddedA, paddedB) && bufA.length === bufB.length;
}

function requireAdminAuth(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).send('Admin not configured. Set ADMIN_PASSWORD in the environment.');
  }

  const header = req.headers.authorization || '';
  const [scheme, encoded] = header.split(' ');
  if (scheme === 'Basic' && encoded) {
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    const sepIndex = decoded.indexOf(':');
    const user = decoded.slice(0, sepIndex);
    const pass = decoded.slice(sepIndex + 1);
    if (safeEqual(user, ADMIN_USER) && safeEqual(pass, ADMIN_PASSWORD)) {
      return next();
    }
  }

  res.set('WWW-Authenticate', 'Basic realm="Velvei Admin"');
  return res.status(401).send('Authentication required.');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

app.get('/api/waitlist/count', countLimiter, async (req, res, next) => {
  try {
    res.json(await getCounts());
  } catch (err) {
    next(err);
  }
});

app.post('/api/waitlist', joinLimiter, async (req, res, next) => {
  try {
    // Honeypot: a hidden field real users never see or fill. Bots that
    // auto-fill every input trip it — pretend success without writing anything.
    const honeypot = String((req.body && req.body.website) || '').trim();
    if (honeypot) {
      return res.status(201).json(await getCounts());
    }

    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: 'invalid_email' });
    }

    const before = await getCounts();
    if (before.count >= SEAT_LIMIT) {
      return res.status(409).json({ error: 'seats_full', ...before });
    }

    try {
      await pool.query('INSERT INTO waitlist (email) VALUES ($1)', [email]);
    } catch (err) {
      if (err.code === '23505') {
        // unique_violation
        return res.status(409).json({ error: 'already_registered', ...(await getCounts()) });
      }
      throw err;
    }

    res.status(201).json(await getCounts());
  } catch (err) {
    next(err);
  }
});

app.get('/admin', adminLimiter, requireAdminAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT email, created_at FROM waitlist ORDER BY id DESC');
    const counts = await getCounts();

    const rowsHtml = rows
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r.email)}</td>
        <td>${escapeHtml(new Date(r.created_at).toISOString().replace('T', ' ').slice(0, 19))}</td>
      </tr>`
      )
      .join('');

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex, nofollow">
<title>Velvei — Admin</title>
<style>
  body{font-family:'IBM Plex Mono',monospace;background:#211318;color:#F6F1EC;padding:40px;margin:0;}
  h1{font-family:Georgia,serif;color:#C98A83;margin:0 0 4px;font-size:28px;font-weight:400;}
  .sub{color:rgba(246,241,236,.5);margin-bottom:28px;font-size:13px;}
  table{width:100%;border-collapse:collapse;max-width:700px;}
  th,td{text-align:right;padding:10px 12px;border-bottom:1px solid rgba(246,241,236,.12);font-size:14px;}
  th{color:#8FA38A;font-weight:normal;text-transform:uppercase;font-size:11px;letter-spacing:.05em;}
  .empty{color:rgba(246,241,236,.4);padding:20px 0;font-size:14px;}
  a.export{display:inline-block;margin-top:24px;color:#C9A66B;text-decoration:none;font-size:13px;}
  a.export:hover{text-decoration:underline;}
</style>
</head>
<body>
  <h1>velvei — قائمة الانتظار</h1>
  <div class="sub">${counts.count} / ${counts.limit} إجمالي (${rows.length} تسجيل حقيقي + ${SEED_OFFSET} قاعدة تسويقية)</div>
  ${
    rows.length
      ? `<table>
    <thead><tr><th>البريد الإلكتروني</th><th>تاريخ التسجيل (UTC)</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>`
      : '<div class="empty">لا يوجد تسجيلات حقيقية بعد</div>'
  }
  <a class="export" href="/admin/export.csv">تحميل CSV ↓</a>
</body>
</html>`);
  } catch (err) {
    next(err);
  }
});

app.get('/admin/export.csv', adminLimiter, requireAdminAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT email, created_at FROM waitlist ORDER BY id');
    const csv = ['email,created_at']
      .concat(rows.map((r) => `${r.email},${new Date(r.created_at).toISOString()}`))
      .join('\n');
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="velvei-waitlist.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Velvei server running -> http://localhost:${PORT}/velvei-experience.html`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
