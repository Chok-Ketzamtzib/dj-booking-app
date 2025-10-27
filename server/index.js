import express from 'express';
import session from 'express-session';
import pg from 'pg';
import connectPg from 'connect-pg-simple';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';
import xss from 'xss';
import dayjs from 'dayjs';
import axios from 'axios';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.warn("Warning: DATABASE_URL not set. In Replit, create a SQL Database or set the connection string in Secrets.");
}

const { Pool } = pg;
const pgPool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

const PgSession = connectPg(session);
const sessionStore = new PgSession({ pool: pgPool, tableName: 'session' });

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('tiny'));

// Rate-limit the booking endpoint
const bookingLimiter = rateLimit({ windowMs: 60 * 1000, max: 5 });

function sanitize(text) {
  return xss(text ?? '', { whiteList: {}, stripIgnoreTag: true, stripIgnoreTagBody: ['script'] });
}

// --- API routes ---
const api = express.Router();

api.get('/gigs', async (req, res) => {
  try {
    const { rows } = await pgPool.query("SELECT * FROM bookings WHERE status='confirmed' ORDER BY event_date ASC LIMIT 5");
    res.json(rows);
  } catch (e) {
    res.json([]);
  }
});

api.post('/book', bookingLimiter, async (req, res) => {
  const { event_date, name, email, phone, venue, city, message } = req.body;
  if (!event_date || !name || !email) return res.status(400).json({ error: 'Missing required fields.' });
  try {
    const id = uuidv4();
    await pgPool.query(
      `INSERT INTO bookings (id, event_date, name, email, phone, venue, city, message) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, event_date, sanitize(name), sanitize(email), sanitize(phone), sanitize(venue), sanitize(city), sanitize(message)]
    );
    if (process.env.DISCORD_WEBHOOK_URL) {
      try {
        await axios.post(process.env.DISCORD_WEBHOOK_URL, {
          content: `🎧 New booking request from **${name}** on ${event_date}\nEmail: ${email}${phone ? ' | Phone: '+phone : ''}\nVenue: ${venue || 'n/a'} (${city || 'n/a'})`
        });
      } catch (err) { /* swallow webhook errors */ }
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error' });
  }
});

// Sessions
app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 hours
}));

api.post('/admin/login', async (req, res) => {
  const { password } = req.body;
  if (password && process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD) {
    req.session.authenticated = true;
    return res.json({ ok: true });
  }
  return res.status(401).json({ error: 'Invalid password' });
});

api.post('/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

api.get('/admin/bookings', requireAuth, async (req, res) => {
  try {
    const { rows } = await pgPool.query("SELECT * FROM bookings ORDER BY created_at DESC");
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error' });
  }
});

api.post('/admin/status/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await pgPool.query("UPDATE bookings SET status=$1 WHERE id=$2", [status, id]);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Update failed' });
  }
});

api.get('/admin/export.csv', requireAuth, async (req, res) => {
  try {
    const { rows } = await pgPool.query("SELECT * FROM bookings ORDER BY created_at DESC");
    const header = Object.keys(rows[0] || {id:'',created_at:'',event_date:'',name:'',email:'',phone:'',venue:'',city:'',message:'',status:''}).join(',');
    const csv = [header, ...rows.map(r => [
      r.id,
      r.created_at?.toISOString?.() || r.created_at,
      (r.event_date?.toISOString?.() ? r.event_date.toISOString().slice(0,10) : r.event_date),
      JSON.stringify(r.name), JSON.stringify(r.email), JSON.stringify(r.phone), JSON.stringify(r.venue),
      JSON.stringify(r.city), JSON.stringify(r.message), r.status
    ].join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bookings.csv"');
    res.send(csv);
  } catch (e) {
    console.error(e);
    res.status(500).send('Export failed');
  }
});

app.use('/api', api);

// --- Static front-end (built by Vite) ---
const distPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(distPath));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`DJ Vue app listening on http://localhost:${PORT}`);
});
