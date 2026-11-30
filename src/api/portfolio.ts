import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { portfolio, clients } from "../db/schema.js";
import { authenticateToken, requireAdmin } from "./middleware.js";
import { asc, eq } from "drizzle-orm";

export const portfolioRouter = Router();
export const clientsRouter = Router();

function toSafeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeOptionalSafeUrl(raw: unknown): string | null {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function pickPortfolioPayload(body: any) {
  const title = String(body?.title || "").trim();
  const rawSlug = String(body?.slug || "").trim() || title;
  const slug = toSafeSlug(rawSlug);

  if (!title) {
    throw new Error("Project title is required.");
  }
  if (!slug) {
    throw new Error("A valid URL slug is required.");
  }

  return {
    title,
    slug,
    clientName: body?.clientName ? String(body.clientName).trim() : null,
    description: body?.description ? String(body.description).trim() : null,
    featuredImage: normalizeOptionalSafeUrl(body?.featuredImage),
    projectUrl: normalizeOptionalSafeUrl(body?.projectUrl),
  };
}

function pickClientPayload(body: any) {
  const name = String(body?.name || "").trim();
  const logoUrl = normalizeOptionalSafeUrl(body?.logoUrl);
  if (!name) throw new Error("Client name is required.");
  if (!logoUrl) throw new Error("Client logo URL is required.");

  return {
    name,
    logoUrl,
    websiteUrl: normalizeOptionalSafeUrl(body?.websiteUrl),
    sortOrder: Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0,
  };
}

// --- Portfolio Routes ---
portfolioRouter.get("/", async (_req: Request, res: Response) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    const items = await db.select().from(portfolio);
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch portfolio" });
  }
});

portfolioRouter.post("/", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const payload = pickPortfolioPayload(req.body || {});
    const existing = await db.select().from(portfolio).where(eq(portfolio.slug, payload.slug)).get();
    if (existing) {
      return res.status(400).json({ error: "A portfolio project with this slug already exists." });
    }
    const newItem = await db.insert(portfolio).values(payload).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    const msg = error?.message || "Failed to create portfolio item";
    const status = msg.includes("required") || msg.includes("already exists") ? 400 : 500;
    res.status(status).json({ error: msg });
  }
});

portfolioRouter.put("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid portfolio item ID." });
    }
    const payload = pickPortfolioPayload(req.body || {});
    const slugOwner = await db.select().from(portfolio).where(eq(portfolio.slug, payload.slug)).get();
    if (slugOwner && slugOwner.id !== id) {
      return res.status(400).json({ error: "Another portfolio project already uses this slug." });
    }

    const updated = await db
      .update(portfolio)
      .set(payload)
      .where(eq(portfolio.id, id))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ error: "Portfolio item not found." });
    }
    res.json(updated[0]);
  } catch (error: any) {
    const msg = error?.message || "Failed to update portfolio item";
    const status = msg.includes("required") || msg.includes("already") ? 400 : 500;
    res.status(status).json({ error: msg });
  }
});

portfolioRouter.delete("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    await db.delete(portfolio).where(eq(portfolio.id, Number(req.params.id)));
    res.json({ message: "Portfolio item deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete portfolio item" });
  }
});

// --- Clients Routes ---
clientsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    const items = await db
      .select()
      .from(clients)
      .orderBy(asc(clients.sortOrder), asc(clients.id));
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

clientsRouter.post("/", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const payload = pickClientPayload(req.body || {});
    const newItem = await db.insert(clients).values(payload).returning();
    let result = newItem?.[0];
    if (!result) {
      result = await db.select().from(clients).where(eq(clients.name, payload.name)).get();
    }
    res.status(201).json(result);
  } catch (error: any) {
    console.error("Create client error:", error);
    res.status(400).json({ error: error.message || "Failed to create client" });
  }
});

clientsRouter.put("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid client ID" });
    }
    const payload = pickClientPayload(req.body || {});
    const updated = await db
      .update(clients)
      .set(payload)
      .where(eq(clients.id, id))
      .returning();
    let result = updated?.[0];
    if (!result) {
      result = await db.select().from(clients).where(eq(clients.id, id)).get();
    }
    if (!result) {
      return res.status(404).json({ error: "Client not found" });
    }
    res.json(result);
  } catch (error: any) {
    console.error("Update client error:", error);
    res.status(400).json({ error: error.message || "Failed to update client" });
  }
});

clientsRouter.delete("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    await db.delete(clients).where(eq(clients.id, Number(req.params.id)));
    res.json({ message: "Client deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete client" });
  }
});
