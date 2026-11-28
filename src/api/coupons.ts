import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { coupons } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq, desc } from "drizzle-orm";

export const couponsRouter = Router();

export async function evaluateCoupon(rawCode: string, subtotal: number) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) {
    return { valid: false, error: "Please enter a promo code." };
  }

  const found = await db.select().from(coupons).where(eq(coupons.code, code)).get();
  if (!found || found.isActive === 0) {
    return { valid: false, error: "Invalid or inactive promo code." };
  }

  if (found.expiresAt) {
    const expiryTime = new Date(found.expiresAt).getTime();
    if (!Number.isNaN(expiryTime) && Date.now() > expiryTime) {
      return { valid: false, error: "This promo code has expired." };
    }
  }

  if (found.usageLimit && (found.usedCount || 0) >= found.usageLimit) {
    return { valid: false, error: "Promo code usage limit reached." };
  }

  const minOrder = Number(found.minOrderAmount || 0);
  if (subtotal < minOrder) {
    return {
      valid: false,
      error: `Minimum order of ৳${minOrder.toLocaleString()} required for ${code}.`,
    };
  }

  let discountAmount = 0;
  if (found.discountType === "fixed") {
    discountAmount = Number(found.discountValue || 0);
  } else {
    discountAmount = Math.round((subtotal * Number(found.discountValue || 0)) / 100);
    if (found.maxDiscount && found.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, Number(found.maxDiscount));
    }
  }

  discountAmount = Math.max(0, Math.min(subtotal, Math.round(discountAmount)));

  return {
    valid: true,
    coupon: found,
    code: found.code,
    discountType: found.discountType,
    discountValue: found.discountValue,
    discountAmount,
  };
}

// Public: Validate coupon against subtotal
couponsRouter.post("/validate", async (req: Request, res: Response) => {
  try {
    const subtotal = Math.max(0, Number(req.body?.subtotal || 0));
    const result = await evaluateCoupon(req.body?.code, subtotal);
    if (!result.valid) {
      return res.status(400).json({ valid: false, error: result.error });
    }
    res.json({
      valid: true,
      code: result.code,
      discountType: result.discountType,
      discountValue: result.discountValue,
      discountAmount: result.discountAmount,
    });
  } catch {
    res.status(500).json({ valid: false, error: "Failed to validate promo code." });
  }
});

// Admin: List all coupons
couponsRouter.get("/", authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch coupons" });
  }
});

// Admin: Create coupon
couponsRouter.post("/", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const discountValue = Number(req.body?.discountValue || 0);
    if (!code || discountValue <= 0) {
      return res.status(400).json({ error: "Valid coupon code and discount value are required." });
    }

    const discountType = req.body?.discountType === "fixed" ? "fixed" : "percent";
    if (discountType === "percent" && discountValue > 90) {
      return res.status(400).json({ error: "Percentage discount cannot exceed 90%." });
    }

    const created = await db
      .insert(coupons)
      .values({
        code,
        discountType,
        discountValue,
        minOrderAmount: Math.max(0, Number(req.body?.minOrderAmount || 0)),
        maxDiscount: req.body?.maxDiscount ? Number(req.body.maxDiscount) : null,
        usageLimit: req.body?.usageLimit ? Number(req.body.usageLimit) : null,
        expiresAt: req.body?.expiresAt || null,
        isActive: req.body?.isActive === 0 || req.body?.isActive === false ? 0 : 1,
      })
      .returning();

    res.status(201).json(created[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create coupon" });
  }
});

// Admin: Update coupon
couponsRouter.put("/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const updates: Record<string, any> = {};
    if (req.body?.code !== undefined) updates.code = String(req.body.code).trim().toUpperCase();
    if (req.body?.discountType !== undefined) updates.discountType = req.body.discountType === "fixed" ? "fixed" : "percent";
    if (req.body?.discountValue !== undefined) updates.discountValue = Number(req.body.discountValue);
    if (req.body?.minOrderAmount !== undefined) updates.minOrderAmount = Math.max(0, Number(req.body.minOrderAmount));
    if (req.body?.maxDiscount !== undefined) updates.maxDiscount = req.body.maxDiscount ? Number(req.body.maxDiscount) : null;
    if (req.body?.usageLimit !== undefined) updates.usageLimit = req.body.usageLimit ? Number(req.body.usageLimit) : null;
    if (req.body?.expiresAt !== undefined) updates.expiresAt = req.body.expiresAt || null;
    if (req.body?.isActive !== undefined) updates.isActive = req.body.isActive ? 1 : 0;

    const updated = await db
      .update(coupons)
      .set(updates)
      .where(eq(coupons.id, id))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ error: "Coupon not found" });
    }
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update coupon" });
  }
});

// Admin: Delete coupon
couponsRouter.delete("/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(coupons).where(eq(coupons.id, Number(req.params.id)));
    res.json({ message: "Coupon deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete coupon" });
  }
});
