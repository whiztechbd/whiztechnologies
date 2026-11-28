import { Router, Response } from "express";
import { db } from "../db/index.js";
import { consultations, notifications } from "../db/schema.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
  requireAdmin,
  AuthRequest,
} from "./middleware.js";
import { CONSULTATION_TIERS } from "./catalog-constants.js";
import { sendTelegramNotification } from "./telegram.js";
import { eq, desc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const consultationsRouter = Router();

// Public: List consultation tiers
consultationsRouter.get("/tiers", (_req, res) => {
  res.json(CONSULTATION_TIERS);
});

// Public / Logged-in: Create consultation booking
consultationsRouter.post("/", optionalAuthenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      topic,
      tierId,
      preferredDate,
      preferredSlot,
      paymentMethod,
      transactionId,
      notes,
    } = req.body || {};

    if (
      !String(customerName || "").trim() ||
      !String(customerEmail || "").trim() ||
      !String(customerPhone || "").trim() ||
      !String(preferredDate || "").trim() ||
      !String(preferredSlot || "").trim()
    ) {
      return res.status(400).json({ error: "Please fill in all required booking fields." });
    }

    const tier = CONSULTATION_TIERS.find((t) => t.id === tierId) || CONSULTATION_TIERS[0];
    const isPaidTier = tier.fee > 0;

    if (isPaidTier && !String(transactionId || "").trim()) {
      return res
        .status(400)
        .json({ error: "Please enter your bKash/Nagad Transaction ID for paid consultation sessions." });
    }

    const bookingRef = `CONS-${uuidv4().split("-")[0].toUpperCase()}`;
    const created = await db
      .insert(consultations)
      .values({
        userId: req.user?.userId || null,
        bookingRef,
        customerName: String(customerName).trim(),
        customerEmail: String(customerEmail).trim(),
        customerPhone: String(customerPhone).trim(),
        topic: String(topic || "General Strategy").trim(),
        tierName: tier.name,
        feeAmount: tier.fee,
        preferredDate: String(preferredDate).trim(),
        preferredSlot: String(preferredSlot).trim(),
        paymentMethod: isPaidTier ? String(paymentMethod || "bkash").trim() : "free",
        transactionId: isPaidTier ? String(transactionId).trim() : null,
        notes: notes ? String(notes).trim() : null,
        status: "pending",
        paymentStatus: isPaidTier ? "unpaid" : "free",
      })
      .returning();

    await sendTelegramNotification(
      `📅 <b>New Consultation Booking</b>\n\n<b>Ref:</b> #${bookingRef}\n<b>Client:</b> ${String(customerName).trim()}\n<b>Session:</b> ${tier.name} (৳${tier.fee})\n<b>Schedule:</b> ${preferredDate} @ ${preferredSlot}`
    );

    await db.insert(notifications).values({
      title: "New Consultation Booking",
      message: `${String(customerName).trim()} booked ${tier.name} (#${bookingRef})`,
      link: `/admin/monetization`,
    });

    res.status(201).json({ message: "Consultation booked successfully", booking: created[0] });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to book consultation" });
  }
});

// Authenticated User: Get my consultations
consultationsRouter.get("/my", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const items = await db
      .select()
      .from(consultations)
      .where(eq(consultations.userId, req.user!.userId))
      .orderBy(desc(consultations.createdAt));
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch consultations" });
  }
});

// Admin: Get all consultations
consultationsRouter.get("/", authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(consultations).orderBy(desc(consultations.createdAt));
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch consultations" });
  }
});

// Admin: Update consultation status / paymentStatus
consultationsRouter.put(
  "/:id/status",
  authenticateToken,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    try {
      const updates: Record<string, any> = {};
      if (req.body?.status) updates.status = req.body.status;
      if (req.body?.paymentStatus) updates.paymentStatus = req.body.paymentStatus;

      const updated = await db
        .update(consultations)
        .set(updates)
        .where(eq(consultations.id, Number(req.params.id)))
        .returning();

      if (!updated.length) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(updated[0]);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to update consultation" });
    }
  }
);
