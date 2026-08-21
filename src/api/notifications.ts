import { Router, Response } from "express";
import { db } from "../db/index.js";
import { notifications } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq, desc } from "drizzle-orm";

export const notificationsRouter = Router();

// Get all notifications
notificationsRouter.get("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(notifications).orderBy(desc(notifications.createdAt));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// Mark one as read
notificationsRouter.put("/:id/read", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.update(notifications)
      .set({ isRead: 1 })
      .where(eq(notifications.id, Number(req.params.id)));
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark as read" });
  }
});

// Mark all as read
notificationsRouter.put("/read-all", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.update(notifications).set({ isRead: 1 });
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark all as read" });
  }
});
