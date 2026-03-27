// lib/db.js
const Database = require('better-sqlite3');
const path     = require('path');

const db = new Database(path.join(process.cwd(), 'signspeak.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT    NOT NULL DEFAULT (datetime('now')),
    ended_at   TEXT,
    status     TEXT    NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS messages (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id      INTEGER NOT NULL REFERENCES sessions(id),
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    translated_text TEXT    NOT NULL,
    raw_signs       TEXT,
    confidence_avg  REAL,
    is_shortcut     INTEGER NOT NULL DEFAULT 0
  );
`);

module.exports = db;
