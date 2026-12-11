const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subject TEXT DEFAULT 'General',
    status TEXT DEFAULT 'Not Started',
    planned_minutes INTEGER DEFAULT 50,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const countRow = db.prepare('SELECT COUNT(*) AS count FROM items').get();
if (countRow.count === 0) {
  const insert = db.prepare(
    'INSERT INTO items (title, subject, status, planned_minutes) VALUES (?, ?, ?, ?)'
  );
  insert.run('Definite Integration', 'Mathematics', 'In Progress', 50);
  insert.run("Gauss's Law", 'Physics', 'Not Started', 60);
}

module.exports = db;
