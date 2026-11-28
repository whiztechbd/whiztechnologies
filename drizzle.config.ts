import { defineConfig } from 'drizzle-kit';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

function cleanEnvValue(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

function resolveDatabaseConfig(): { isRemote: boolean; url: string; authToken?: string } {
  let dbUrl =
    cleanEnvValue(process.env.DATABASE_URL) ||
    cleanEnvValue(process.env.TURSO_DATABASE_URL) ||
    cleanEnvValue(process.env.LIBSQL_URL) ||
    'file:sqlite.db';
  let authToken =
    cleanEnvValue(process.env.DATABASE_AUTH_TOKEN) ||
    cleanEnvValue(process.env.TURSO_AUTH_TOKEN) ||
    cleanEnvValue(process.env.LIBSQL_AUTH_TOKEN);
  if (authToken.toLowerCase().startsWith('bearer ')) {
    authToken = authToken.slice(7).trim();
  }

  const isRemote =
    dbUrl.startsWith('http://') ||
    dbUrl.startsWith('https://') ||
    dbUrl.startsWith('libsql://') ||
    dbUrl.startsWith('wss://');

  if (!isRemote) {
    const rawPath = dbUrl.replace(/^file:\/\//, '').replace(/^file:/, '');
    const resolvedPath = path.resolve(rawPath);
    const dir = path.dirname(resolvedPath);

    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      dbUrl = `file:${resolvedPath}`;
    } catch {
      const fallbackPath = path.resolve(process.cwd(), 'sqlite.db');
      dbUrl = `file:${fallbackPath}`;
    }
  }

  return { isRemote, url: dbUrl, authToken };
}

const dbConfig = resolveDatabaseConfig();

export default defineConfig(
  dbConfig.isRemote
    ? {
        schema: './src/db/schema.ts',
        out: './drizzle',
        dialect: 'turso',
        dbCredentials: {
          url: dbConfig.url,
          authToken: dbConfig.authToken,
        },
      }
    : {
        schema: './src/db/schema.ts',
        out: './drizzle',
        dialect: 'sqlite',
        dbCredentials: {
          url: dbConfig.url,
        },
      }
);
