import { Router, Response } from "express";
import { db } from "../db/index.js";
import { products, productCategories } from "../db/schema.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
  requireAdmin,
  AuthRequest,
} from "./middleware.js";
import { eq } from "drizzle-orm";

export const shopRouter = Router();

function sanitizeProductForRequester(item: any, role?: string) {
  if (role === "admin" || role === "super_admin") {
    return item;
  }
  const { digitalDeliveryUrl: _url, digitalDeliveryNote: _note, ...publicItem } = item;
  return publicItem;
}

function normalizeSafeDeliveryUrl(rawUrl: unknown): string | null {
  if (!rawUrl) return null;
  const trimmed = String(rawUrl).trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  throw new Error("Digital download URL must start with http://, https://, or /");
}

function pickProductPayload(body: any) {
  const payload: Record<string, any> = {};
  if (body.categoryId !== undefined) {
    payload.categoryId = Number.isFinite(Number(body.categoryId)) && Number(body.categoryId) > 0
      ? Number(body.categoryId)
      : null;
  }
  if (body.name !== undefined) payload.name = String(body.name).trim();
  if (body.slug !== undefined) payload.slug = String(body.slug).trim();
  if (body.sku !== undefined) payload.sku = body.sku ? String(body.sku).trim() : null;
  if (body.shortDescription !== undefined) payload.shortDescription = body.shortDescription ? String(body.shortDescription) : null;
  if (body.description !== undefined) payload.description = body.description ? String(body.description) : null;
  if (body.price !== undefined) payload.price = Number(body.price) || 0;
  if (body.salePrice !== undefined) {
    payload.salePrice = Number(body.salePrice) > 0 ? Number(body.salePrice) : null;
  }
  if (body.stock !== undefined) payload.stock = Number(body.stock) || 0;
  if (body.isDigital !== undefined) payload.isDigital = Boolean(body.isDigital);
  if (body.digitalDeliveryUrl !== undefined) {
    payload.digitalDeliveryUrl = normalizeSafeDeliveryUrl(body.digitalDeliveryUrl);
  }
  if (body.digitalDeliveryNote !== undefined) {
    payload.digitalDeliveryNote = body.digitalDeliveryNote ? String(body.digitalDeliveryNote).trim() : null;
  }
  if (body.featuredImage !== undefined) payload.featuredImage = body.featuredImage ? String(body.featuredImage).trim() : null;
  if (body.gallery !== undefined) payload.gallery = body.gallery || null;
  if (body.status !== undefined) payload.status = String(body.status);
  return payload;
}

// --- Categories ---
shopRouter.get("/categories", async (_req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(productCategories);
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

shopRouter.post("/categories", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const newItem = await db
      .insert(productCategories)
      .values({
        name: String(req.body?.name || "").trim(),
        slug: String(req.body?.slug || "").trim(),
        description: req.body?.description ? String(req.body.description) : null,
      })
      .returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

shopRouter.put("/categories/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await db
      .update(productCategories)
      .set({
        name: String(req.body?.name || "").trim(),
        slug: String(req.body?.slug || "").trim(),
        description: req.body?.description ? String(req.body.description) : null,
      })
      .where(eq(productCategories.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

shopRouter.delete("/categories/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(productCategories).where(eq(productCategories.id, Number(req.params.id)));
    res.json({ message: "Category deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Products ---
shopRouter.get("/products", optionalAuthenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(products);
    res.json(items.map((item) => sanitizeProductForRequester(item, req.user?.role)));
  } catch {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

shopRouter.get("/products/:slug", optionalAuthenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const slugOrId = req.params.slug;
    let result = await db.select().from(products).where(eq(products.slug, slugOrId));
    if (result.length === 0 && !isNaN(Number(slugOrId))) {
      result = await db.select().from(products).where(eq(products.id, Number(slugOrId)));
    }
    if (result.length === 0) return res.status(404).json({ error: "Product not found" });
    res.json(sanitizeProductForRequester(result[0], req.user?.role));
  } catch {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

shopRouter.post("/products", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const payload = pickProductPayload(req.body || {});
    const newItem = await db.insert(products).values(payload as any).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

shopRouter.put("/products/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const payload = pickProductPayload(req.body || {});
    const updated = await db
      .update(products)
      .set(payload)
      .where(eq(products.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

shopRouter.delete("/products/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(products).where(eq(products.id, Number(req.params.id)));
    res.json({ message: "Product deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
