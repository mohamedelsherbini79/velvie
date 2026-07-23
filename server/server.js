const path = require('path');
const express = require('express');
const cors = require('cors');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const SEAT_LIMIT = 100;
// Starting social-proof number from the original mock design (73/100 already "taken").
// Real signups are added on top of this offset, capped at SEAT_LIMIT.
const SEED_OFFSET = 73;

const db = new DatabaseSync(path.join(__dirname, 'velvei.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS waitlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const countStmt = db.prepare('SELECT COUNT(*) AS n FROM waitlist');
const insertStmt = db.prepare('INSERT INTO waitlist (email) VALUES (?)');

function getCounts() {
  const real = countStmt.get().n;
  const count = Math.min(SEED_OFFSET + real, SEAT_LIMIT);
  return { count, limit: SEAT_LIMIT, left: Math.max(SEAT_LIMIT - count, 0) };
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/waitlist/count', (req, res) => {
  res.json(getCounts());
});

app.post('/api/waitlist', (req, res) => {
  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  if (!emailRe.test(email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }

  const before = getCounts();
  if (before.count >= SEAT_LIMIT) {
    return res.status(409).json({ error: 'seats_full', ...before });
  }

  try {
    insertStmt.run(email);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'already_registered', ...getCounts() });
    }
    throw err;
  }

  res.status(201).json(getCounts());
});

app.listen(PORT, () => {
  console.log(`Velvei server running -> http://localhost:${PORT}/velvei-experience.html`);
});
