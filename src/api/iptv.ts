import { Router, Response } from "express";
import { db } from "../db/index.js";
import { iptvPackages, iptvSubscriptions } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq } from "drizzle-orm";

export const iptvRouter = Router();

// --- Packages ---
iptvRouter.get("/packages", async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(iptvPackages);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch IPTV packages" });
  }
});

iptvRouter.post("/packages", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const newItem = await db.insert(iptvPackages).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

iptvRouter.put("/packages/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await db
      .update(iptvPackages)
      .set(req.body)
      .where(eq(iptvPackages.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

iptvRouter.delete("/packages/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(iptvPackages).where(eq(iptvPackages.id, Number(req.params.id)));
    res.json({ message: "Package deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Subscriptions (Admin) ---
iptvRouter.get("/subscriptions", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(iptvSubscriptions);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subscriptions" });
  }
});
