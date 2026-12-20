import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config();

function cleanEnvValue(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

function findEnvByPattern(
  preferredKeys: string[],
  valueMatcher?: (v: string) => boolean
): { key: string; value: string } | null {
  for (const key of preferredKeys) {
    const cleaned = cleanEnvValue(process.env[key]);
    if (cleaned && (!valueMatcher || valueMatcher(cleaned))) {
      return { key, value: cleaned };
    }
  }
  for (const [key, raw] of Object.entries(process.env)) {
    if (!raw) continue;
    const cleaned = cleanEnvValue(raw);
    if (cleaned && valueMatcher && valueMatcher(cleaned)) {
      return { key, value: cleaned };
    }
  }
  return null;
}

function resolveDatabaseConfig(): {
  dbUrl: string;
  authToken?: string;
  filePath: string | null;
  isRemote: boolean;
  isEphemeral: boolean;
  envKeyUsed: string | null;
} {
  const urlMatch = findEnvByPattern(
    [
      'DATABASE_URL',
      'TURSO_DATABASE_URL',
      'TURSO_DB_URL',
      'LIBSQL_URL',
      'LIBSQL_DATABASE_URL',
    ],
    (v) =>
      v.startsWith('libsql://') ||
      v.startsWith('wss://') ||
      /^https?:\/\/.*turso/i.test(v) ||
      /^https?:\/\/.*libsql/i.test(v)
  );

  let dbUrl = urlMatch?.value || 'file:sqlite.db';
  const envKeyUsed = urlMatch?.key || null;

  let authToken =
    cleanEnvValue(process.env.DATABASE_AUTH_TOKEN) ||
    cleanEnvValue(process.env.TURSO_AUTH_TOKEN) ||
    cleanEnvValue(process.env.TURSO_DB_AUTH_TOKEN) ||
    cleanEnvValue(process.env.LIBSQL_AUTH_TOKEN) ||
    cleanEnvValue(process.env.TURSO_TOKEN) ||
    cleanEnvValue(process.env.DB_AUTH_TOKEN);

  if (!authToken) {
    const tokenEntry = Object.entries(process.env).find(
      ([k, v]) => /TURSO.*TOKEN|LIBSQL.*TOKEN|DATABASE.*AUTH.*TOKEN/i.test(k) && Boolean(cleanEnvValue(v))
    );
    if (tokenEntry) {
      authToken = cleanEnvValue(tokenEntry[1]);
    }
  }

  if (authToken.toLowerCase().startsWith('bearer ')) {
    authToken = authToken.slice(7).trim();
  }

  let filePath: string | null = null;
  let isEphemeral = false;

  const isRemote =
    dbUrl.startsWith('http://') ||
    dbUrl.startsWith('https://') ||
    dbUrl.startsWith('libsql://') ||
    dbUrl.startsWith('wss://');

  if (isRemote) {
    try {
      const parsed = new URL(dbUrl.replace(/^libsql:\/\//, 'https://'));
      const queryToken = parsed.searchParams.get('authToken');
      if (queryToken && !authToken) {
        authToken = queryToken.trim();
      }
      if (queryToken) {
        parsed.searchParams.delete('authToken');
        const cleaned = parsed.toString();
        dbUrl = dbUrl.startsWith('libsql://')
          ? cleaned.replace(/^https:\/\//, 'libsql://')
          : cleaned;
      }
    } catch {
      // Keep dbUrl as-is if URL parsing fails
    }
  } else {
    const rawPath = dbUrl.replace(/^file:\/\//, '').replace(/^file:/, '');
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
      isEphemeral = Boolean(process.env.VERCEL);
    } catch (err: any) {
      console.warn(`[DB] Warning: Cannot access configured database directory "${dir}": ${err?.message}. Falling back to local ./sqlite.db`);
      const fallbackPath = process.env.VERCEL
        ? path.join('/tmp', 'sqlite.db')
        : path.resolve(process.cwd(), 'sqlite.db');
      filePath = fallbackPath;
      dbUrl = `file:${fallbackPath}`;
      isEphemeral = Boolean(process.env.VERCEL);
    }
  }

  if (process.env.VERCEL && !isRemote) {
    console.error(
      "[DB] CRITICAL: Running on Vercel WITHOUT a remote Turso/LibSQL URL! Falling back to ephemeral /tmp/sqlite.db — data will NOT persist across requests/deployments."
    );
  }

  return { dbUrl, authToken: authToken || undefined, filePath, isRemote, isEphemeral, envKeyUsed };
}

let {
  dbUrl: activeDbUrl,
  authToken: activeAuthToken,
  filePath: activeFilePath,
  isRemote: activeIsRemote,
  isEphemeral: activeIsEphemeral,
  envKeyUsed: activeEnvKeyUsed,
} = resolveDatabaseConfig();

export function getDbStatus() {
  return {
    mode: activeIsRemote
      ? "remote-turso"
      : activeIsEphemeral
      ? "ephemeral-tmp"
      : "local-file",
    isRemote: activeIsRemote,
    isEphemeral: activeIsEphemeral,
    envKeyUsed: activeEnvKeyUsed,
    hasAuthToken: Boolean(activeAuthToken),
    isVercel: Boolean(process.env.VERCEL),
  };
}

function createLibsqlClient() {
  return createClient({
    url: activeDbUrl,
    ...(activeAuthToken ? { authToken: activeAuthToken } : {}),
  });
}

// Create SQLite / Turso client
export let sqliteClient = createLibsqlClient();

// Create Drizzle ORM instance
export let db = drizzle(sqliteClient, { schema });

let dbReadyPromise: Promise<void> | null = null;

export const ensureDbReady = async (): Promise<void> => {
  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      // Fast-path: on remote Turso databases that are already initialized, skip 50+ DDL/seed round-trips
      if (activeIsRemote) {
        try {
          const fastCheck = await sqliteClient.execute(
            "SELECT COUNT(*) as count FROM settings"
          );
          const count = Number(
            fastCheck.rows?.[0]?.[0] ?? (fastCheck.rows?.[0] as any)?.count ?? 0
          );
          if (count > 0) {
            return;
          }
        } catch {
          // Table missing or schema needs creation -> fall through to full migrateDb()
        }
      }
      await migrateDb();
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  return dbReadyPromise;
};

export const migrateDb = async (isFallbackAttempt = false) => {
  // 1. Run PRAGMA integrity check only for local file SQLite databases
  if (!activeIsRemote && activeFilePath) {
    try {
      const checkRes = await sqliteClient.execute("PRAGMA integrity_check");
      const status = checkRes.rows?.[0]?.[0] || (checkRes.rows?.[0] as any)?.integrity_check;
      if (status && status !== "ok") {
        throw new Error(`Integrity check failed: ${status}`);
      }
    } catch (err: any) {
      console.error(`[DB] Database corrupted or invalid: ${err?.message}. Auto-recovering...`);
      if (fs.existsSync(activeFilePath)) {
        try {
          fs.unlinkSync(activeFilePath);
          console.log(`[DB] Corrupted database file removed at ${activeFilePath}`);
        } catch (rmErr: any) {
          console.error(`[DB] Error unlinking corrupted file:`, rmErr?.message);
        }
      }
      sqliteClient = createLibsqlClient();
      db = drizzle(sqliteClient, { schema });
    }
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
        seo_title TEXT,
        meta_description TEXT,
        published_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS portfolio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        category TEXT,
        client_name TEXT,
        project_url TEXT,
        image_url TEXT,
        featured_image TEXT,
        description TEXT,
        featured INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        logo_url TEXT NOT NULL,
        website_url TEXT,
        sort_order INTEGER DEFAULT 0
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        subject TEXT,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS custom_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id),
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT,
        project_type TEXT NOT NULL,
        budget_range TEXT,
        requirements TEXT,
        status TEXT DEFAULT 'new',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS media (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_name TEXT NOT NULL,
        file_url TEXT NOT NULL,
        mime_type TEXT,
        size_bytes INTEGER,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        link TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS brand_offers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        offer_slug TEXT NOT NULL UNIQUE,
        brand_key TEXT NOT NULL,
        brand_name TEXT NOT NULL,
        brand_domain TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT,
        discount_badge TEXT,
        offer_price REAL,
        original_price REAL,
        promo_code TEXT,
        image_url TEXT,
        offer_url TEXT NOT NULL,
        is_live_synced INTEGER DEFAULT 0,
        synced_at TEXT DEFAULT CURRENT_TIMESTAMP,
        sort_order INTEGER DEFAULT 0
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        discount_type TEXT DEFAULT 'percent',
        discount_value REAL NOT NULL,
        min_order_amount REAL DEFAULT 0,
        max_discount REAL,
        usage_limit INTEGER,
        used_count INTEGER DEFAULT 0,
        expires_at TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS consultations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id),
        booking_ref TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        topic TEXT NOT NULL,
        tier_name TEXT NOT NULL,
        fee_amount REAL DEFAULT 0,
        preferred_date TEXT NOT NULL,
        preferred_slot TEXT NOT NULL,
        payment_method TEXT,
        transaction_id TEXT,
        notes TEXT,
        status TEXT DEFAULT 'pending',
        payment_status TEXT DEFAULT 'unpaid',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS referral_commissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        referrer_user_id INTEGER REFERENCES users(id) NOT NULL,
        order_id INTEGER REFERENCES orders(id) NOT NULL,
        order_number TEXT NOT NULL,
        order_total REAL NOT NULL,
        commission_rate REAL DEFAULT 0.1,
        commission_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await sqliteClient.execute(`
      CREATE TABLE IF NOT EXISTS referral_payouts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) NOT NULL,
        amount REAL NOT NULL,
        method TEXT NOT NULL,
        account_number TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure default settings exist
    const checkSettings = await sqliteClient.execute("SELECT COUNT(*) as count FROM settings");
    const count = Number(checkSettings.rows?.[0]?.[0] ?? (checkSettings.rows?.[0] as any)?.count ?? 0);
    if (count === 0) {
      console.log("[DB] Inserting default settings...");
      const defaultSettings = [
        ['siteName', 'Whiz Technologies SaaS Builder'],
        ['siteTitle', 'Whiz Technologies - Leading IT Solutions & SaaS Platform'],
        ['contactEmail', 'whiztechbd@gmail.com'],
        ['contactPhone', '+880 1878 044243'],
        ['contactAddress', 'Gulshan 2, Dhaka, Bangladesh'],
        ['currency', 'BDT'],
        ['currencySymbol', '৳'],
        ['topBarEnabled', 'true'],
        ['topBarText', '🎉 Launch your Dream E-commerce Business Today with Whiz Technologies! Special 20% discount on Enterprise plan.'],
        ['shippingDhaka', '60'],
        ['shippingOutside', '120'],
        ['paymentBkash', 'true'],
        ['paymentNagad', 'true'],
        ['paymentSslcommerz', 'true'],
        ['paymentCod', 'true'],
        ['footerAbout', 'Whiz Technologies is Bangladesh\'s premium E-commerce SaaS builder. We empower entrepreneurs to launch and scale their online stores with cutting-edge tools.'],
        ['heroBanners', JSON.stringify([
          {
            id: 'b1',
            title: 'Build Your Dream E-Commerce Store',
            subtitle: 'Whiz Technologies provides everything you need to start, run, and grow your online business in Bangladesh.',
            imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2015&q=80',
            buttonText: 'Start Your Free Trial',
            buttonLink: '/register'
          },
          {
            id: 'b2',
            title: 'Integrated Payment Gateways',
            subtitle: 'Accept payments seamlessly via bKash, Nagad, and SSLCommerz straight out of the box.',
            imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
            buttonText: 'Explore Features',
            buttonLink: '/services'
          },
          {
            id: 'b3',
            title: 'Scale Your Business Faster',
            subtitle: 'Mobile-first design, lightning-fast performance, and built-in SEO tools for maximum conversion.',
            imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
            buttonText: 'View Pricing',
            buttonLink: '/products'
          }
        ])]
      ];
      for (const [k, v] of defaultSettings) {
        await sqliteClient.execute({
          sql: "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
          args: [k, v]
        });
      }
    }

    // Ensure missing columns exist on legacy tables
    const alterStatements = [
      "ALTER TABLE blog_posts ADD COLUMN seo_title TEXT",
      "ALTER TABLE blog_posts ADD COLUMN meta_description TEXT",
      "ALTER TABLE blog_posts ADD COLUMN published_at TEXT",
      "ALTER TABLE portfolio ADD COLUMN featured_image TEXT",
      "ALTER TABLE users ADD COLUMN referral_code TEXT",
      "ALTER TABLE users ADD COLUMN referral_balance REAL DEFAULT 0",
      "ALTER TABLE products ADD COLUMN digital_delivery_url TEXT",
      "ALTER TABLE products ADD COLUMN digital_delivery_note TEXT",
      "ALTER TABLE orders ADD COLUMN coupon_code TEXT",
      "ALTER TABLE orders ADD COLUMN discount_amount REAL DEFAULT 0",
      "ALTER TABLE orders ADD COLUMN referral_code TEXT",
    ];
    for (const stmt of alterStatements) {
      try {
        await sqliteClient.execute(stmt);
      } catch {
        // Column already exists
      }
    }

    // Seed starter promo coupon if none exist
    const checkCoupons = await sqliteClient.execute("SELECT COUNT(*) as count FROM coupons");
    const couponsCount = Number(checkCoupons.rows?.[0]?.[0] ?? (checkCoupons.rows?.[0] as any)?.count ?? 0);
    if (couponsCount === 0) {
      await sqliteClient.execute({
        sql: "INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, usage_limit, used_count, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        args: ["WHIZ10", "percent", 10, 1000, 2500, 500, 0, 1],
      });
    }

    // Ensure super admin user exists without overwriting password on every cold start
    const checkAdmin = await sqliteClient.execute({
      sql: "SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1",
      args: ["whiztechbd@gmail.com"]
    });
    if (!checkAdmin.rows || checkAdmin.rows.length === 0) {
      const initialPassword = process.env.ADMIN_DEFAULT_PASSWORD || "admin123";
      const defaultHash = await bcrypt.hash(initialPassword, 10);
      await sqliteClient.execute({
        sql: `INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        args: ["Super Admin", "whiztechbd@gmail.com", defaultHash, "super_admin"]
      });
      console.log("[DB] Super admin account initialized (whiztechbd@gmail.com).");
    }

    // Auto-seed Services if empty
    const checkServices = await sqliteClient.execute("SELECT COUNT(*) as count FROM services");
    const servicesCount = Number(checkServices.rows?.[0]?.[0] ?? (checkServices.rows?.[0] as any)?.count ?? 0);
    if (servicesCount === 0) {
      console.log("[DB] Seeding default services...");
      const defaultServices = [
        ['E-commerce SaaS Platform', 'ecommerce-saas', 'All-in-one platform to build, manage, and scale your online store.', 'Whiz Technologies is a fully managed cloud solution. Get inventory management, advanced analytics, custom domain support, and built-in local payment gateways (bKash, Nagad, SSLCommerz).', 'Monitor', 'https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80', 25000, 'published', 1],
        ['Custom Enterprise Software', 'enterprise-software', 'Tailor-made software solutions to automate your business operations.', 'From custom ERPs to HR Management systems, we build scalable and secure enterprise software tailored to your specific workflows and business needs.', 'Code', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80', 150000, 'published', 2],
        ['Digital Marketing & SEO', 'digital-marketing', 'Drive targeted traffic and increase sales with data-driven marketing.', 'Comprehensive digital marketing strategies including Search Engine Optimization (SEO), Social Media Marketing (SMM), and Pay-Per-Click (PPC) advertising tailored for the Bangladeshi market.', 'TrendingUp', 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80', 15000, 'published', 3]
      ];
      for (const s of defaultServices) {
        await sqliteClient.execute({
          sql: "INSERT OR IGNORE INTO services (name, slug, short_description, full_description, icon, featured_image, price, status, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          args: s
        });
      }
    }

    // Auto-seed Product Categories & Products if empty
    const checkProducts = await sqliteClient.execute("SELECT COUNT(*) as count FROM products");
    const productsCount = Number(checkProducts.rows?.[0]?.[0] ?? (checkProducts.rows?.[0] as any)?.count ?? 0);
    if (productsCount === 0) {
      console.log("[DB] Seeding default products...");
      await sqliteClient.execute("INSERT OR IGNORE INTO product_categories (id, name, slug, description) VALUES (1, 'SaaS Subscriptions', 'saas', 'Monthly/Yearly SaaS plans')");
      await sqliteClient.execute("INSERT OR IGNORE INTO product_categories (id, name, slug, description) VALUES (2, 'Ready Software', 'ready-software', 'One-time purchase software')");

      const defaultProducts = [
        [1, 'Whiz Technologies Basic Plan (Yearly)', 'shopdesh-basic', 'SD-BASIC-1Y', 12000, 10000, 999, 'Perfect for new businesses. Up to 500 products, bKash & Nagad integration.', 'Start your e-commerce journey with the Basic plan. Includes a free sub-domain (.shopdesh.com), standard themes, bKash/Nagad manual integration, up to 500 products, and standard support.', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 1, 'published'],
        [1, 'Whiz Technologies Pro Plan (Yearly)', 'shopdesh-pro', 'SD-PRO-1Y', 25000, 20000, 999, 'For growing brands. Custom domain, unlimited products, SSLCommerz.', 'The Pro plan includes everything in Basic, plus Custom Domain integration, Unlimited Products, Automated SSLCommerz/bKash API integrations, advanced analytics, and priority 24/7 support.', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 1, 'published'],
        [2, 'Smart POS System (Offline)', 'smart-pos', 'SD-POS-01', 15000, null, 50, 'Desktop Point of Sale software for retail shops and supershops.', 'Robust POS system with barcode scanner support, inventory management, daily sales reporting, and invoice printing capabilities. One-time installation charge.', 'https://images.unsplash.com/photo-1556740758-90de374c12ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 0, 'published']
      ];
      for (const p of defaultProducts) {
        await sqliteClient.execute({
          sql: "INSERT OR IGNORE INTO products (category_id, name, slug, sku, price, sale_price, stock, short_description, description, featured_image, is_digital, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          args: p
        });
      }
    }

    // Auto-seed Clients if empty
    const checkClients = await sqliteClient.execute("SELECT COUNT(*) as count FROM clients");
    const clientsCount = Number(checkClients.rows?.[0]?.[0] ?? (checkClients.rows?.[0] as any)?.count ?? 0);
    if (clientsCount === 0) {
      console.log("[DB] Seeding default clients...");
      const defaultClients = [
        ['Daraz BD', 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Daraz_logo_color.png', 1],
        ['Pathao', 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Pathao_Logo.svg', 2],
        ['Chaldal', 'https://chaldal.com/asset/Egg.ChaldalWeb.Fabric/Egg.ChaldalWeb/1.0.119/Default/components/header/Header/images/logo-small.png', 3],
        ['Walton', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Walton_Group_Logo.svg/1024px-Walton_Group_Logo.svg.png', 4]
      ];
      for (const c of defaultClients) {
        await sqliteClient.execute({
          sql: "INSERT OR IGNORE INTO clients (name, logo_url, sort_order) VALUES (?, ?, ?)",
          args: c
        });
      }
    }

    // Auto-seed Portfolio if empty
    const checkPortfolio = await sqliteClient.execute("SELECT COUNT(*) as count FROM portfolio");
    const portfolioCount = Number(checkPortfolio.rows?.[0]?.[0] ?? (checkPortfolio.rows?.[0] as any)?.count ?? 0);
    if (portfolioCount === 0) {
      console.log("[DB] Seeding default portfolio items...");
      const defaultPortfolio = [
        ['TechGadgets E-Commerce', 'techgadgets', 'E-Commerce Platform', 'TechGadgets BD', 'https://example.com', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'A fully responsive electronic gadget store with integrated local payments and multi-warehouse inventory management.', 1],
        ['DeshiFashion Boutique', 'deshifashion', 'Fashion & Apparel', 'DeshiFashion', 'https://example.com', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'A visually stunning online clothing boutique featuring custom sizing charts and Instagram feed integration.', 1],
        ['HealthyBites Organic', 'healthybites', 'Food & Grocery', 'HealthyBites', 'https://example.com', 'https://images.unsplash.com/photo-1506617420156-8e4536971650?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1506617420156-8e4536971650?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'Grocery and organic food delivery app with recurring subscriptions and delivery slots.', 1]
      ];
      for (const pf of defaultPortfolio) {
        await sqliteClient.execute({
          sql: "INSERT OR IGNORE INTO portfolio (title, slug, category, client_name, project_url, image_url, featured_image, description, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          args: pf
        });
      }
    }

    // Auto-seed Blog Posts if empty
    const checkBlog = await sqliteClient.execute("SELECT COUNT(*) as count FROM blog_posts");
    const blogCount = Number(checkBlog.rows?.[0]?.[0] ?? (checkBlog.rows?.[0] as any)?.count ?? 0);
    if (blogCount === 0) {
      console.log("[DB] Seeding default blog...");
      await sqliteClient.execute("INSERT OR IGNORE INTO blog_categories (id, name, slug) VALUES (1, 'E-commerce Tips', 'ecommerce-tips')");
      await sqliteClient.execute("INSERT OR IGNORE INTO blog_categories (id, name, slug) VALUES (2, 'Company News', 'news')");

      const defaultBlogs = [
        [1, 'How to Start an E-Commerce Business in Bangladesh', 'start-ecommerce-bangladesh', 'Starting an e-commerce business in Bangladesh has never been easier. With platforms like Whiz Technologies, you can launch a store within minutes.', '<p>Starting an e-commerce business in Bangladesh has never been easier. With platforms like Whiz Technologies, you can launch a store within minutes.</p><h3>1. Choose Your Niche</h3><p>Identify products that are in high demand but have low competition.</p><h3>2. Set up Payment Gateways</h3><p>Customers prefer bKash and Cash on Delivery. Make sure your site supports them.</p><h3>3. Reliable Logistics</h3><p>Partner with courier services like Pathao or Steadfast to ensure timely deliveries across the country.</p>', 'https://images.unsplash.com/photo-1661956602116-aa6865609028?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'published'],
        [1, 'Top 5 Strategies to Increase Your Online Sales', 'increase-online-sales', 'Driving traffic to your store is just the beginning. You need to convert that traffic into paying customers.', '<p>Driving traffic to your store is just the beginning. You need to convert that traffic into paying customers.</p><ul><li><strong>High-Quality Images:</strong> Clear photos build trust.</li><li><strong>Clear Product Descriptions:</strong> Detail the benefits, not just features.</li><li><strong>Smooth Checkout:</strong> A complicated checkout process leads to cart abandonment.</li></ul>', 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'published']
      ];
      for (const b of defaultBlogs) {
        await sqliteClient.execute({
          sql: "INSERT OR IGNORE INTO blog_posts (category_id, title, slug, summary, content, featured_image, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
          args: b
        });
      }
    }
  } catch (initErr: any) {
    const message = initErr?.message || String(initErr);
    const isAuthError = message.includes("401") || message.toLowerCase().includes("unauthorized");

    if (activeIsRemote && isAuthError && !isFallbackAttempt && !process.env.VERCEL) {
      console.warn(
        "[DB] Remote LibSQL/Turso authentication failed (HTTP 401). Check DATABASE_URL and DATABASE_AUTH_TOKEN. Falling back to local sqlite.db."
      );
      const fallbackPath = path.resolve(process.cwd(), "sqlite.db");
      activeDbUrl = `file:${fallbackPath}`;
      activeAuthToken = undefined;
      activeFilePath = fallbackPath;
      activeIsRemote = false;
      sqliteClient = createLibsqlClient();
      db = drizzle(sqliteClient, { schema });
      await migrateDb(true);
      return;
    }

    console.error("[DB] Table auto-migration error:", message);
    if (process.env.VERCEL) {
      throw initErr;
    }
  }
};
