import { createClient } from '@libsql/client';

const db = createClient({
  url: 'file:sqlite.db',
});

async function run() {
  try {
    await db.execute('ALTER TABLE products ADD COLUMN is_digital INTEGER DEFAULT 0;');
    console.log("Added is_digital column to products.");
  } catch (e) {
    console.log("is_digital column might already exist.");
  }
  
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        link TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Created notifications table.");
  } catch (e) {
    console.log("Failed to create notifications table:", e);
  }
}

run();
