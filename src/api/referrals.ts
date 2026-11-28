import { Router, Response } from "express";
import { db } from "../db/index.js";
import { users, referralCommissions, referralPayouts } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq, desc } from "drizzle-orm";

export const referralsRouter = Router();

function generateReferralCode(userId: number, name?: string | null): string {
  const cleanPrefix = (name || "WHIZ")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, "X");
  return `WHIZ-${cleanPrefix}${userId}`;
}

// Authenticated User: Get my referral code, balance, commissions & payouts
referralsRouter.get("/me", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    let user = await db
      .select({
        id: users.id,
        name: users.name,
        referralCode: users.referralCode,
        referralBalance: users.referralBalance,
      })
      .from(users)
      .where(eq(users.id, userId))
      .get();

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    let code = user.referralCode;
    if (!code) {
      code = generateReferralCode(user.id, user.name);
      await db.update(users).set({ referralCode: code }).where(eq(users.id, userId));
    }

    const commissions = await db
      .select()
      .from(referralCommissions)
      .where(eq(referralCommissions.referrerUserId, userId))
      .orderBy(desc(referralCommissions.createdAt));

    const payouts = await db
      .select()
      .from(referralPayouts)
      .where(eq(referralPayouts.userId, userId))
      .orderBy(desc(referralPayouts.createdAt));

    res.json({
      referralCode: code,
      referralBalance: Number(user.referralBalance || 0),
      commissionRate: 10,
      commissions,
      payouts,
    });
  } catch {
    res.status(500).json({ error: "Failed to load referral dashboard" });
  }
});

// Authenticated User: Request withdrawal payout (min 500 BDT)
referralsRouter.post("/payout", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const amount = Math.round(Number(req.body?.amount || 0));
    const method = String(req.body?.method || "bkash").trim();
    const accountNumber = String(req.body?.accountNumber || "").trim();

    if (amount < 500) {
      return res.status(400).json({ error: "Minimum payout withdrawal is ৳500." });
    }
    if (!accountNumber || accountNumber.length < 10) {
      return res.status(400).json({ error: "Please provide a valid bKash or Nagad number." });
    }

    const user = await db
      .select({ id: users.id, referralBalance: users.referralBalance })
      .from(users)
      .where(eq(users.id, userId))
      .get();

    const currentBalance = Number(user?.referralBalance || 0);
    if (!user || amount > currentBalance) {
      return res.status(400).json({ error: "Insufficient referral balance for this withdrawal." });
    }

    await db
      .update(users)
      .set({ referralBalance: currentBalance - amount })
      .where(eq(users.id, userId));

    const created = await db
      .insert(referralPayouts)
      .values({
        userId,
        amount,
        method,
        accountNumber,
        status: "pending",
      })
      .returning();

    res.status(201).json({ payout: created[0], remainingBalance: currentBalance - amount });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to request payout" });
  }
});

// Admin: View all partner payouts and commissions
referralsRouter.get("/admin", authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const payouts = await db.select().from(referralPayouts).orderBy(desc(referralPayouts.createdAt));
    const commissions = await db
      .select()
      .from(referralCommissions)
      .orderBy(desc(referralCommissions.createdAt));
    res.json({ payouts, commissions });
  } catch {
    res.status(500).json({ error: "Failed to load referral records" });
  }
});

// Admin: Update payout status (if rejected, refund balance)
referralsRouter.put(
  "/admin/payouts/:id",
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    try {
      const id = Number(req.params.id);
      const nextStatus = req.body?.status;
      if (!["pending", "paid", "rejected"].includes(nextStatus)) {
        return res.status(400).json({ error: "Invalid payout status" });
      }

      const existing = await db.select().from(referralPayouts).where(eq(referralPayouts.id, id)).get();
      if (!existing) {
        return res.status(404).json({ error: "Payout request not found" });
      }

      if (nextStatus === "rejected" && existing.status !== "rejected") {
        const user = await db
          .select({ referralBalance: users.referralBalance })
          .from(users)
          .where(eq(users.id, existing.userId))
          .get();
        await db
          .update(users)
          .set({ referralBalance: Number(user?.referralBalance || 0) + Number(existing.amount) })
          .where(eq(users.id, existing.userId));
      }

      const updated = await db
        .update(referralPayouts)
        .set({ status: nextStatus })
        .where(eq(referralPayouts.id, id))
        .returning();

      res.json(updated[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to update payout status" });
    }
  }
);
