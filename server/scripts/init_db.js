import fs from 'fs';
import path from 'path';
import url from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

(async () => {
  try {
    await pool.query(sql);
    console.log("Database initialized successfully.");
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
})();
