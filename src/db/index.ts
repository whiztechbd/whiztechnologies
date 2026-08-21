import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

function resolveDatabaseUrl(): { dbUrl: string; filePath: string | null } {
  let dbUrl = process.env.DATABASE_URL || 'file:sqlite.db';
  let filePath: string | null = null;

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
          try { fs.unlinkSync(resolvedPath); } catch (_) {}
        } else if (stats.size >= 16) {
          const fd = fs.openSync(resolvedPath, 'r');
          const buffer = Buffer.alloc(16);
          fs.readSync(fd, buffer, 0, 16, 0);
          fs.closeSync(fd);
          const header = buffer.toString('utf8', 0, 15);
          if (header !== 'SQLite format 3') {
            console.warn(`[DB] Corrupted SQLite file header detected in "${resolvedPath}". Removing corrupted file.`);
            try { fs.unlinkSync(resolvedPath); } catch (_) {}
          }
        }
      }

      filePath = resolvedPath;
      dbUrl = `file:${resolvedPath}`;
    } catch (err: any) {
      console.warn(`[DB] Warning: Cannot access configured database directory "${dir}": ${err?.message}. Falling back to local ./sqlite.db`);
      const fallbackPath = path.resolve(process.cwd(), 'sqlite.db');
      filePath = fallbackPath;
      dbUrl = `file:${fallbackPath}`;
    }
  }

  return { dbUrl, filePath };
}

const { dbUrl: activeDbUrl, filePath: activeFilePath } = resolveDatabaseUrl();

// Create SQLite client
export let sqliteClient = createClient({
  url: activeDbUrl,
});

// Create Drizzle ORM instance
export let db = drizzle(sqliteClient, { schema });

export const migrateDb = async () => {
  // 1. Run PRAGMA integrity check
  try {
    const checkRes = await sqliteClient.execute("PRAGMA integrity_check");
    const status = checkRes.rows?.[0]?.[0] || (checkRes.rows?.[0] as any)?.integrity_check;
    if (status && status !== "ok") {
      throw new Error(`Integrity check failed: ${status}`);
    }
  } catch (err: any) {
    console.error(`[DB] Database corrupted or invalid: ${err?.message}. Auto-recovering...`);
    if (activeFilePath && fs.existsSync(activeFilePath)) {
      try {
        fs.unlinkSync(activeFilePath);
        console.log(`[DB] Corrupted database file removed at ${activeFilePath}`);
      } catch (rmErr: any) {
        console.error(`[DB] Error unlinking corrupted file:`, rmErr?.message);
      }
    }
    sqliteClient = createClient({ url: activeDbUrl });
    db = drizzle(sqliteClient, { schema });
  }

  // 2. Create core tables if they do not exist
  try {
    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        phone TEXT,
        address TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS services (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        short_description TEXT,
        full_description TEXT,
        icon TEXT,
        featured_image TEXT,
        price REAL,
        status TEXT DEFAULT 'published',
        sort_order INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS product_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER REFERENCES product_categories(id),
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        sku TEXT UNIQUE,
        price REAL NOT NULL,
        sale_price REAL,
        stock INTEGER DEFAULT 0,
        short_description TEXT,
        description TEXT,
        featured_image TEXT,
        is_digital INTEGER DEFAULT 0,
        status TEXT DEFAULT 'published',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id),
        order_number TEXT NOT NULL UNIQUE,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        payment_method TEXT,
        payment_status TEXT DEFAULT 'unpaid',
        transaction_id TEXT,
        shipping_address TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER REFERENCES orders(id) NOT NULL,
        product_id INTEGER REFERENCES products(id),
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS iptv_packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        duration_months INTEGER NOT NULL,
        price REAL NOT NULL,
        original_price REAL,
        description TEXT,
        features TEXT,
        status TEXT DEFAULT 'active',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS iptv_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) NOT NULL,
        package_id INTEGER REFERENCES iptv_packages(id),
        order_id INTEGER REFERENCES orders(id),
        status TEXT DEFAULT 'awaiting_activation',
        activation_code TEXT,
        expires_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS blog_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER REFERENCES blog_categories(id),
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        summary TEXT,
        content TEXT NOT NULL,
        featured_image TEXT,
        author_id INTEGER REFERENCES users(id),
        status TEXT DEFAULT 'published',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS portfolio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        client_name TEXT,
        project_url TEXT,
        image_url TEXT,
        description TEXT,
        featured INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        logo_url TEXT,
        website_url TEXT,
        sort_order INTEGER DEFAULT 0
      );
    `);

    // Ensure default settings exist
    const checkSettings = await sqliteClient.execute("SELECT COUNT(*) as count FROM settings");
    const count = Number(checkSettings.rows?.[0]?.[0] ?? (checkSettings.rows?.[0] as any)?.count ?? 0);
    if (count === 0) {
      console.log("[DB] Inserting default settings...");
      const defaultSettings = [
        ['siteName', 'Whiz Technologies SaaS Builder'],
        ['contactEmail', 'whiztechbd@gmail.com'],
        ['contactPhone', '+880 1878 044243'],
        ['contactAddress', 'Gulshan 2, Dhaka, Bangladesh'],
        ['currency', 'BDT'],
        ['currencySymbol', '৳'],
        ['topBarEnabled', 'true'],
        ['topBarText', '🎉 Launch your Dream E-commerce Business Today with Whiz Technologies!'],
        ['shippingDhaka', '60'],
        ['shippingOutside', '120'],
        ['paymentBkash', 'true'],
        ['paymentNagad', 'true'],
        ['paymentSslcommerz', 'true'],
        ['paymentCod', 'true'],
        ['footerAbout', 'Whiz Technologies is Bangladesh\'s premium E-commerce SaaS builder.']
      ];
      for (const [k, v] of defaultSettings) {
        await sqliteClient.execute({
          sql: "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
          args: [k, v]
        });
      }
    }

    // Ensure super admin user exists
    const checkAdmin = await sqliteClient.execute({
      sql: "SELECT id FROM users WHERE email = ? LIMIT 1",
      args: ["whiztechbd@gmail.com"]
    });
    if (!checkAdmin.rows || checkAdmin.rows.length === 0) {
      // bcrypt hash for 'admin123'
      const defaultHash = "$2a$10$8Y6J4tV1g8jG3O.tE7bJXeW3a8M1xR1d9BvB2eF3.x/y5z0qM2uG6"; 
      await sqliteClient.execute({
        sql: `INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        args: ["Super Admin", "whiztechbd@gmail.com", defaultHash, "super_admin"]
      });
      console.log("[DB] Super admin account initialized (whiztechbd@gmail.com).");
    }
  } catch (initErr: any) {
    console.error("[DB] Table auto-migration error:", initErr?.message);
  }
};
