import { Router, Response } from "express";
import { db } from "../db/index.js";
import { orders, orderItems, notifications } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { sendTelegramNotification } from "./telegram.js";
import { eq, desc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const ordersRouter = Router();

// Public/Customer: Place an order
ordersRouter.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { items, totalAmount, shippingAddress, paymentMethod, transactionId } = req.body;
    const userId = req.user?.userId || null; // Can be guest

    const orderNumber = `WHIZ-${uuidv4().split('-')[0].toUpperCase()}`;

    // Create Order
    const newOrder = await db.insert(orders).values({
      userId,
      orderNumber,
      totalAmount,
      shippingAddress,
      paymentMethod,
      transactionId,
      status: 'pending',
      paymentStatus: 'unpaid'
    }).returning();

    const orderId = newOrder[0].id;

    // Create Order Items
    for (const item of items) {
      await db.insert(orderItems).values({
        orderId,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price
      });
    }

    // Add Notification
    // Send Telegram Notification
    const tgMessage = `📦 <b>New Order Received!</b>\n\n<b>Order ID:</b> #${orderNumber}\n<b>Amount:</b> ৳${totalAmount}\n<b>Payment Method:</b> ${paymentMethod}\n\n<a href="https://yourwebsite.com/admin/orders">View Order Details</a>`;
    await sendTelegramNotification(tgMessage);

    await db.insert(notifications).values({
      title: "New E-commerce Order",
      message: `Order #${orderNumber} placed for ৳${totalAmount}`,
      link: `/admin/orders`
    });

    res.status(201).json({ message: "Order placed successfully", order: newOrder[0] });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to place order" });
  }
});

// Public: Track order status safely by orderNumber (no PII exposed)
ordersRouter.get("/track/:orderNumber", async (req: AuthRequest, res: Response) => {
  try {
    const normalized = String(req.params.orderNumber || "")
      .trim()
      .replace(/^#/, "")
      .toUpperCase();

    if (!normalized) {
      return res.status(400).json({ error: "Order number is required" });
    }

    const found = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, normalized));

    if (!found.length) {
      return res.status(404).json({ error: "No order found with that order number" });
    }

    const order = found[0];
    const items = await db
      .select({
        id: orderItems.id,
        productName: orderItems.productName,
        quantity: orderItems.quantity,
        price: orderItems.price,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      items,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to track order" });
  }
});

// Admin: Get all orders
ordersRouter.get("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    res.json(allOrders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Admin: Get order details
ordersRouter.get("/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const order = await db.select().from(orders).where(eq(orders.id, Number(req.params.id)));
    if (!order.length) return res.status(404).json({error: "Order not found"});
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, Number(req.params.id)));
    res.json({...order[0], items});
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

// Admin: Update order status
ordersRouter.put("/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { status, paymentStatus } = req.body;
    const updated = await db
      .update(orders)
      .set({ status, paymentStatus })
      .where(eq(orders.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
