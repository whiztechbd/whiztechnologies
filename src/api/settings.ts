import { Router, Request, Response } from "express";
import { db, sqliteClient, getDbStatus } from "../db/index.js";
import { settings } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";

const router = Router();

const LOGO_URL_KEYS = new Set(["logoUrl", "logoDarkUrl", "faviconUrl"]);

function sanitizeSettingUrl(raw: unknown): string {
  if (!raw) return "";
  const trimmed = String(raw).trim();
  if (!trimmed) return "";
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  ) {
    return trimmed;
  }
  if (/^javascript:/i.test(trimmed) || /^vbscript:/i.test(trimmed)) {
    return "";
  }
  return `https://${trimmed}`;
}

// Get all settings (Public)
router.get("/", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const allSettings = await db.select().from(settings);
    
    // Convert array of key/value to an object
    const settingsObj: Record<string, string | null> = {
      site_name: "Whiz Technologies",
      site_title: "Whiz Technologies - Leading IT Solutions & SaaS Platform",
      currency: "BDT",
      currency_symbol: "৳",
    };
    for (const setting of allSettings) {
      settingsObj[setting.key] = setting.value;
    }
    
    res.json(settingsObj);
  } catch (error) {
    console.error("Failed to fetch settings, returning defaults:", error);
    res.json({
      site_name: "Whiz Technologies",
      site_title: "Whiz Technologies - Leading IT Solutions & SaaS Platform",
      currency: "BDT",
      currency_symbol: "৳",
      contact_email: "whiztechbd@gmail.com",
      contact_phone: "+8801878044243"
    });
  }
});

// Update settings (Admin only)
router.put("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const dbStatus = getDbStatus();
    if (dbStatus.isEphemeral) {
      return res.status(503).json({
        error:
          "Live database is not connected to Turso (using temporary Vercel storage). Please add TURSO_DATABASE_URL (or DATABASE_URL) and TURSO_AUTH_TOKEN (or DATABASE_AUTH_TOKEN) in Vercel Environment Variables and redeploy.",
      });
    }

    const updates = req.body;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ error: "Invalid settings payload" });
    }

    const statements: { sql: string; args: [string, string] }[] = [];
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined && key) {
        const normalized = LOGO_URL_KEYS.has(key)
          ? sanitizeSettingUrl(value)
          : value === null
          ? ""
          : String(value);

        statements.push({
          sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
          args: [key, normalized],
        });
      }
    }

    if (statements.length > 0) {
      await sqliteClient.batch(statements, "write");
    }

    res.json({ message: "Settings updated successfully", savedCount: statements.length });
  } catch (error: any) {
    console.error("Failed to update settings:", error);
    res.status(500).json({ error: error?.message || "Failed to update settings" });
  }
});

export const settingsRouter = router;
