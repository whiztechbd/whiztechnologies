import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

function resolveDatabaseUrl(): string {
  let dbUrl = process.env.DATABASE_URL || 'file:sqlite.db';

  // If this is a local file SQLite path
  const isRemote = dbUrl.startsWith('http://') || dbUrl.startsWith('https://') || dbUrl.startsWith('libsql://');
  if (!isRemote) {
    let rawPath = dbUrl.replace(/^file:\/\//, '').replace(/^file:/, '');
    const resolvedPath = path.resolve(rawPath);
    const dir = path.dirname(resolvedPath);

    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);

      // Verify file if exists
      if (fs.existsSync(resolvedPath)) {
        const stats = fs.statSync(resolvedPath);
        if (stats.size === 0) {
          fs.unlinkSync(resolvedPath);
        } else if (stats.size >= 16) {
          const fd = fs.openSync(resolvedPath, 'r');
          const buffer = Buffer.alloc(16);
          fs.readSync(fd, buffer, 0, 16, 0);
          fs.closeSync(fd);
          const header = buffer.toString('utf8', 0, 15);
          if (header !== 'SQLite format 3') {
            console.warn(`[DB] Corrupted SQLite file header detected in "${resolvedPath}". Removing corrupted file.`);
            fs.unlinkSync(resolvedPath);
          }
        }
      }

      dbUrl = `file:${resolvedPath}`;
    } catch (err: any) {
      console.warn(`[DB] Warning: Cannot access configured database directory "${dir}": ${err?.message}. Falling back to local ./sqlite.db`);
      const fallbackPath = path.resolve(process.cwd(), 'sqlite.db');
      dbUrl = `file:${fallbackPath}`;
    }
  }

  return dbUrl;
}

const activeDbUrl = resolveDatabaseUrl();

// Create SQLite client
export const sqliteClient = createClient({
  url: activeDbUrl,
});

// Create Drizzle ORM instance
export const db = drizzle(sqliteClient, { schema });

// Simple function to run migrations (table creation for now)
export const migrateDb = async () => {
  // Migrations handled via init-db script
};
