import { Router, Request, Response, NextFunction } from "express";
import { db } from "../db/index.js";
import { users, orders, orderItems } from "../db/schema.js";
import { authenticateToken, AuthRequest } from "./middleware.js";
import { eq, desc } from "drizzle-orm";

const router = Router();

// Get current user profile
router.get("/profile", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      address: users.address,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, req.user!.userId)).get();

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Update current user profile
router.put("/profile", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, address } = req.body;
    
    await db.update(users)
      .set({ name, phone, address })
      .where(eq(users.id, req.user!.userId));

    const updatedUser = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      address: users.address,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, req.user!.userId)).get();

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// Get current user's orders
router.get("/orders", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userOrders = await db.select()
      .from(orders)
      .where(eq(orders.userId, req.user!.userId))
      .orderBy(desc(orders.createdAt));

    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get a specific order's items
router.get("/orders/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const orderId = parseInt(req.params.id);
    
    // Ensure order belongs to user
    const order = await db.select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .get();
      
    if (!order || order.userId !== req.user!.userId) {
      return res.status(404).json({ error: "Order not found" }) as any;
    }

    const items = await db.select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

export const userRouter = router;
