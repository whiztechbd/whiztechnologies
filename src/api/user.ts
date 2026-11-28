import { Router, Response } from "express";
import { db } from "../db/index.js";
import { users, orders, orderItems, products } from "../db/schema.js";
import { authenticateToken, AuthRequest } from "./middleware.js";
import { eq, desc } from "drizzle-orm";

const router = Router();

// Get current user profile
router.get("/profile", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        address: users.address,
        referralCode: users.referralCode,
        referralBalance: users.referralBalance,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user!.userId))
      .get();

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Update current user profile
router.put("/profile", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, address } = req.body;

    await db
      .update(users)
      .set({ name, phone, address })
      .where(eq(users.id, req.user!.userId));

    const updatedUser = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        address: users.address,
        referralCode: users.referralCode,
        referralBalance: users.referralBalance,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user!.userId))
      .get();

    res.json(updatedUser);
  } catch {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// Get current user's orders
router.get("/orders", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, req.user!.userId))
      .orderBy(desc(orders.createdAt));

    res.json(userOrders);
  } catch {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Get unlocked digital downloads & license instructions for paid orders
router.get("/digital-assets", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, req.user!.userId))
      .orderBy(desc(orders.createdAt));

    const assets: Array<{
      orderNumber: string;
      orderId: number;
      createdAt: string | null;
      paymentStatus: string | null;
      productName: string;
      quantity: number;
      digitalDeliveryUrl: string | null;
      digitalDeliveryNote: string | null;
      unlocked: boolean;
    }> = [];

    for (const ord of userOrders) {
      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, ord.id));

      for (const item of items) {
        if (item.productId) {
          const prod = await db
            .select()
            .from(products)
            .where(eq(products.id, item.productId))
            .get();
          if (prod && prod.isDigital) {
            const unlocked = ord.paymentStatus === "paid" || ord.status === "delivered";
            assets.push({
              orderNumber: ord.orderNumber,
              orderId: ord.id,
              createdAt: ord.createdAt,
              paymentStatus: ord.paymentStatus,
              productName: item.productName,
              quantity: item.quantity,
              digitalDeliveryUrl: unlocked ? prod.digitalDeliveryUrl || null : null,
              digitalDeliveryNote: unlocked ? prod.digitalDeliveryNote || null : null,
              unlocked,
            });
          }
        } else if (
          item.productName.startsWith("IPTV:") ||
          item.productName.startsWith("Care Plan:") ||
          item.productName.startsWith("Add-On:")
        ) {
          const unlocked = ord.paymentStatus === "paid" || ord.status === "delivered";
          assets.push({
            orderNumber: ord.orderNumber,
            orderId: ord.id,
            createdAt: ord.createdAt,
            paymentStatus: ord.paymentStatus,
            productName: item.productName,
            quantity: item.quantity,
            digitalDeliveryUrl: null,
            digitalDeliveryNote: unlocked
              ? "Active digital service. Check your email or contact support for setup credentials."
              : null,
            unlocked,
          });
        }
      }
    }

    res.json(assets);
  } catch {
    res.status(500).json({ error: "Failed to load digital assets" });
  }
});

// Get a specific order's items
router.get("/orders/:id", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const orderId = parseInt(req.params.id, 10);

    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .get();

    if (!order || order.userId !== req.user!.userId) {
      return res.status(404).json({ error: "Order not found" });
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    res.json({ ...order, items });
  } catch {
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

export const userRouter = router;
