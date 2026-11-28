import { Router, Response } from "express";
import { db } from "../db/index.js";
import {
  orders,
  orderItems,
  notifications,
  products,
  iptvPackages,
  coupons,
  users,
  referralCommissions,
  settings,
} from "../db/schema.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
  requireAdmin,
  AuthRequest,
} from "./middleware.js";
import { sendTelegramNotification } from "./telegram.js";
import { evaluateCoupon } from "./coupons.js";
import { findFixedCatalogPackage } from "./catalog-constants.js";
import { eq, desc, sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const ordersRouter = Router();

// Public/Customer: Place an order with server-side price, coupon, shipping, and referral verification
ordersRouter.post("/", optionalAuthenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      items,
      shippingAddress,
      shippingZone,
      paymentMethod,
      transactionId,
      couponCode,
      referralCode,
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty." });
    }

    const userId = req.user?.userId || null;

    // Resolve authoritative item prices & digital flags from DB/catalog
    const verifiedItems: Array<{
      productId: number | null;
      productName: string;
      quantity: number;
      price: number;
      isDigital: boolean;
    }> = [];

    for (const rawItem of items) {
      const productId = Number(rawItem?.productId);
      const quantity = Math.max(1, Math.min(99, Math.round(Number(rawItem?.quantity || 1))));
      if (!Number.isFinite(productId) || productId <= 0) {
        return res.status(400).json({ error: "Invalid product item in cart." });
      }

      if (productId >= 20000) {
        const pkg = findFixedCatalogPackage(productId);
        if (!pkg) {
          return res.status(400).json({ error: "Selected package or add-on was not found." });
        }
        verifiedItems.push({
          productId: null, // Not in products FK table
          productName: pkg.name,
          quantity,
          price: pkg.price,
          isDigital: pkg.isDigital,
        });
      } else if (productId >= 10000) {
        const iptvId = productId - 10000;
        const pkg = await db.select().from(iptvPackages).where(eq(iptvPackages.id, iptvId)).get();
        if (!pkg) {
          return res.status(400).json({ error: "Selected IPTV package was not found." });
        }
        verifiedItems.push({
          productId: null, // Not in products FK table
          productName: `IPTV: ${pkg.name} (${pkg.durationMonths} ${pkg.durationMonths === 1 ? "Month" : "Months"})`,
          quantity,
          price: Number(pkg.price),
          isDigital: true,
        });
      } else {
        const prod = await db.select().from(products).where(eq(products.id, productId)).get();
        if (!prod) {
          return res.status(400).json({ error: `Product #${productId} could not be found.` });
        }
        const effectivePrice = Number(prod.salePrice || prod.price);
        verifiedItems.push({
          productId: prod.id,
          productName: prod.name,
          quantity,
          price: effectivePrice,
          isDigital: Boolean(prod.isDigital),
        });
      }
    }

    const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const isAllDigital = verifiedItems.every((i) => i.isDigital);

    // Server-side shipping cost
    let shippingCost = 0;
    if (!isAllDigital) {
      const dhakaSetting = await db
        .select()
        .from(settings)
        .where(eq(settings.key, "shippingDhaka"))
        .get();
      const outsideSetting = await db
        .select()
        .from(settings)
        .where(eq(settings.key, "shippingOutside"))
        .get();
      const dhakaFee = parseInt(dhakaSetting?.value || "60", 10) || 60;
      const outsideFee = parseInt(outsideSetting?.value || "120", 10) || 120;
      shippingCost = shippingZone === "outside" ? outsideFee : dhakaFee;
    }

    // Server-side coupon validation
    let appliedCouponCode: string | null = null;
    let discountAmount = 0;
    if (couponCode && String(couponCode).trim()) {
      const couponEval = await evaluateCoupon(String(couponCode), subtotal);
      if (!couponEval.valid) {
        return res.status(400).json({ error: couponEval.error });
      }
      appliedCouponCode = couponEval.code || null;
      discountAmount = couponEval.discountAmount || 0;
    }

    const finalTotal = Math.max(0, subtotal - discountAmount + shippingCost);

    // Validate optional referral code (block self-referral)
    let validReferralCode: string | null = null;
    let referrerUserId: number | null = null;
    if (referralCode && String(referralCode).trim()) {
      const normalizedRef = String(referralCode).trim().toUpperCase();
      const referrer = await db
        .select({ id: users.id, referralCode: users.referralCode })
        .from(users)
        .where(eq(users.referralCode, normalizedRef))
        .get();
      if (referrer && referrer.id !== userId) {
        validReferralCode = referrer.referralCode;
        referrerUserId = referrer.id;
      }
    }

    const orderNumber = `WHIZ-${uuidv4().split("-")[0].toUpperCase()}`;

    const newOrder = await db
      .insert(orders)
      .values({
        userId,
        orderNumber,
        totalAmount: finalTotal,
        shippingAddress: isAllDigital ? "Digital Delivery" : String(shippingAddress || "Standard Delivery"),
        paymentMethod,
        transactionId: transactionId || null,
        couponCode: appliedCouponCode,
        discountAmount,
        referralCode: validReferralCode,
        status: "pending",
        paymentStatus: "unpaid",
      })
      .returning();

    const orderId = newOrder[0].id;

    for (const item of verifiedItems) {
      await db.insert(orderItems).values({
        orderId,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
      });
    }

    if (appliedCouponCode) {
      await db
        .update(coupons)
        .set({ usedCount: sql`COALESCE(${coupons.usedCount}, 0) + 1` })
        .where(eq(coupons.code, appliedCouponCode));
    }

    if (referrerUserId) {
      const commissionBase = Math.max(0, subtotal - discountAmount);
      const commissionAmount = Math.round(commissionBase * 0.1);
      if (commissionAmount > 0) {
        await db.insert(referralCommissions).values({
          referrerUserId,
          orderId,
          orderNumber,
          orderTotal: finalTotal,
          commissionRate: 0.1,
          commissionAmount,
          status: "pending",
        });
      }
    }

    const tgMessage = `📦 <b>New Order Received!</b>\n\n<b>Order ID:</b> #${orderNumber}\n<b>Amount:</b> ৳${finalTotal}${appliedCouponCode ? ` (Coupon: ${appliedCouponCode})` : ""}\n<b>Payment Method:</b> ${paymentMethod}`;
    await sendTelegramNotification(tgMessage);

    await db.insert(notifications).values({
      title: "New E-commerce Order",
      message: `Order #${orderNumber} placed for ৳${finalTotal}`,
      link: `/admin/orders`,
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
      couponCode: order.couponCode,
      discountAmount: order.discountAmount,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      items,
    });
  } catch {
    res.status(500).json({ error: "Failed to track order" });
  }
});

// Admin: Get all orders
ordersRouter.get("/", authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    res.json(allOrders);
  } catch {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// Admin: Get order details
ordersRouter.get("/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const order = await db.select().from(orders).where(eq(orders.id, Number(req.params.id)));
    if (!order.length) return res.status(404).json({ error: "Order not found" });
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, Number(req.params.id)));
    res.json({ ...order[0], items });
  } catch {
    res.status(500).json({ error: "Failed to fetch order details" });
  }
});

// Admin: Update order status / paymentStatus and settle referral commission when paid
ordersRouter.put("/:id/status", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const updates: Record<string, any> = {};
    if (req.body?.status) updates.status = req.body.status;
    if (req.body?.paymentStatus) updates.paymentStatus = req.body.paymentStatus;

    const updated = await db
      .update(orders)
      .set(updates)
      .where(eq(orders.id, orderId))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ error: "Order not found" });
    }

    const updatedOrder = updated[0];

    // Approve pending referral commission once paid or delivered
    if (updatedOrder.paymentStatus === "paid" || updatedOrder.status === "delivered") {
      const pendingComm = await db
        .select()
        .from(referralCommissions)
        .where(eq(referralCommissions.orderId, orderId))
        .get();

      if (pendingComm && pendingComm.status === "pending") {
        await db
          .update(referralCommissions)
          .set({ status: "approved" })
          .where(eq(referralCommissions.id, pendingComm.id));

        await db
          .update(users)
          .set({
            referralBalance: sql`COALESCE(${users.referralBalance}, 0) + ${pendingComm.commissionAmount}`,
          })
          .where(eq(users.id, pendingComm.referrerUserId));
      }
    } else if (updatedOrder.status === "cancelled" || updatedOrder.status === "refunded") {
      await db
        .update(referralCommissions)
        .set({ status: "cancelled" })
        .where(eq(referralCommissions.orderId, orderId));
    }

    res.json(updatedOrder);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
