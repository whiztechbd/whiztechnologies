import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { settings } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";

const router = Router();

// Get all settings (Public)
router.get("/", async (req: Request, res: Response) => {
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
    
    // Since settings is a key-value table, we need to upsert each key
    // SQLite with Drizzle doesn't have a simple upsertMany, so we'll do it one by one
    // or use a transaction
    
    await db.transaction(async (tx) => {
      for (const [key, value] of Object.entries(updates)) {
        if (value !== undefined) {
          await tx.insert(settings)
            .values({ key, value: String(value) })
            .onConflictDoUpdate({
              target: settings.key,
              set: { value: String(value) }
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
