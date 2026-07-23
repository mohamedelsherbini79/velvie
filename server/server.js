require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const SEAT_LIMIT = 100;
// Starting social-proof number from the original mock design (73/100 already "taken").
// Real signups are added on top of this offset, capped at SEAT_LIMIT.
const SEED_OFFSET = 73;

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
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/api/waitlist/count', async (req, res, next) => {
  try {
    res.json(await getCounts());
  } catch (err) {
    next(err);
  }
});

app.post('/api/waitlist', async (req, res, next) => {
  try {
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
