if (process.env.VERCEL === '1') {
  module.exports = null;
} else {
  const fs = require('fs');
  const path = require('path');

  try {
    const Database = require('better-sqlite3');
    const dataDir = path.join(__dirname, '..', 'data');

    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const dbPath = path.join(dataDir, 'santoso.db');
    const db = new Database(dbPath);

    db.pragma('journal_mode = WAL');
    db.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        whatsapp TEXT NOT NULL,
        project_type TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    module.exports = db;
  } catch (error) {
    console.error('Failed to initialize the local SQLite database.', error);
    throw error;
  }
}
