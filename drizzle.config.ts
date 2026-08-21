import { defineConfig } from 'drizzle-kit';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

function resolveDatabaseUrl(): string {
  let dbUrl = process.env.DATABASE_URL || 'file:sqlite.db';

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
      dbUrl = `file:${resolvedPath}`;
    } catch (err: any) {
      const fallbackPath = path.resolve(process.cwd(), 'sqlite.db');
      dbUrl = `file:${fallbackPath}`;
    }
  }

  return dbUrl;
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: resolveDatabaseUrl(),
  },
});
