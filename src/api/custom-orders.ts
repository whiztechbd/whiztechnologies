import { Router, Response } from "express";
import { db } from "../db/index.js";
import { customOrders, notifications } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { sendTelegramNotification } from "./telegram.js";
import { eq, desc } from "drizzle-orm";

export const customOrdersRouter = Router();

// Public: Submit a new custom order request
customOrdersRouter.post("/", async (req: AuthRequest, res: Response) => {
  try {
    // Optionally link to user if logged in
    const userId = req.user?.userId || null;
    const data = { ...req.body, userId };
    
    const newOrder = await db.insert(customOrders).values(data).returning();

    // Add Notification
    // Send Telegram Notification
    const tgMessage = `🚀 <b>New Custom Project Request!</b>\n\n<b>Name:</b> ${data.customerName}\n<b>Type:</b> ${data.projectType}\n<b>Phone:</b> ${data.phone}\n\n<a href="https://yourwebsite.com/admin/custom-orders">View Details</a>`;
    await sendTelegramNotification(tgMessage);

    await db.insert(notifications).values({
      title: "New Custom Project Request",
      message: `Request for ${data.projectType} from ${data.customerName}`,
      link: `/admin/custom-orders`
    });

    res.status(201).json(newOrder[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to submit request" });
  }
});

// Admin: Get all custom orders
customOrdersRouter.get("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(customOrders).orderBy(desc(customOrders.createdAt));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch custom orders" });
  }
});

// Admin: Update status
customOrdersRouter.put("/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const updated = await db
      .update(customOrders)
      .set({ status })
      .where(eq(customOrders.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
