import { db, sqliteClient } from "./src/db/index.js";
import { users, settings } from "./src/db/schema.js";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

async function checkAndRecoverCorruptDb() {
  const dbUrl = process.env.DATABASE_URL || 'file:sqlite.db';
  if (dbUrl.startsWith('http://') || dbUrl.startsWith('https://') || dbUrl.startsWith('libsql://')) {
    return;
  }

  const rawPath = dbUrl.replace(/^file:\/\//, '').replace(/^file:/, '');
  const resolvedPath = path.resolve(rawPath);

  if (fs.existsSync(resolvedPath)) {
    try {
      const res = await sqliteClient.execute("PRAGMA integrity_check");
      const status = res.rows?.[0]?.[0] || res.rows?.[0]?.integrity_check;
      if (status && status !== "ok") {
        throw new Error(`Integrity check failed: ${status}`);
      }
    } catch (err: any) {
      console.error(`[DB RECOVERY] Corrupted database detected at ${resolvedPath}: ${err?.message}`);
      const backupPath = `${resolvedPath}.corrupted.${Date.now()}`;
      try {
        fs.renameSync(resolvedPath, backupPath);
        console.log(`[DB RECOVERY] Backed up corrupted DB to ${backupPath}. A fresh database will be created.`);
      } catch (renameErr: any) {
        console.error(`[DB RECOVERY] Failed to backup file, removing: ${renameErr?.message}`);
        try { fs.unlinkSync(resolvedPath); } catch (_) {}
      }
    }
  }
}

async function init() {
  await checkAndRecoverCorruptDb();

  console.log("Running database migrations...");
  try {
    execSync("npx drizzle-kit push", { stdio: "inherit" });
  } catch (err) {
    console.warn("Drizzle Kit Push encountered an issue (this is common if indexes already exist). Proceeding...");
  }

  let isDbEmpty = false;
  try {
    const settingsCount = await db.select().from(settings).limit(1);
    isDbEmpty = settingsCount.length === 0;
  } catch (err: any) {
    console.error("Error reading settings table:", err?.message);
    if (err?.message?.includes("malformed") || err?.message?.includes("SQLITE_CORRUPT")) {
      console.log("Database file is malformed. Resetting...");
      await checkAndRecoverCorruptDb();
      try {
        execSync("npx drizzle-kit push", { stdio: "inherit" });
      } catch (_) {}
    }
    isDbEmpty = true;
  }

  if (isDbEmpty) {
    console.log("Database is empty or uninitialized. Running seed...");
    try {
      execSync("npx tsx seed.ts", { stdio: "inherit" });
    } catch (err: any) {
      console.error("Seed script failed:", err?.message);
    }
  } else {
    console.log("Database already seeded. Skipping seed.");
  }

  // Ensure super admin exists
  try {
    const email = "whiztechbd@gmail.com";
    const password = await bcrypt.hash("admin123", 10);
    const existingUser = await db.select().from(users).where(eq(users.email, email));
    
    if (existingUser.length === 0) {
      await db.insert(users).values({
        name: "Super Admin",
        email: email,
        password: password,
        role: "super_admin"
      });
      console.log("Admin user created!");
    } else {
      console.log("Admin user already exists.");
    }
  } catch (err: any) {
    console.error("Failed to check/create admin user:", err?.message);
  }
}

init().catch(err => {
  console.error("Initialization failed:", err);
  process.exit(1);
});

