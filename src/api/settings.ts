import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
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
    const updates = req.body;
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ error: "Invalid settings payload" });
    }

    await db.transaction(async (tx) => {
      for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined && key) {
          const normalized = LOGO_URL_KEYS.has(key)
            ? sanitizeSettingUrl(value)
            : value === null
            ? ""
            : String(value);

          await tx.insert(settings)
            .values({ key, value: normalized })
            .onConflictDoUpdate({
              target: settings.key,
              set: { value: normalized }
            });
        }
      }
    });

    res.json({ message: "Settings updated successfully" });
  } catch (error) {
    console.error("Failed to update settings:", error);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export const settingsRouter = router;
