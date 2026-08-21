import { Router, Response } from "express";
import { db } from "../db/index.js";
import { products, productCategories } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq } from "drizzle-orm";

export const shopRouter = Router();

// --- Categories ---
shopRouter.get("/categories", async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(productCategories);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

shopRouter.post("/categories", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const newItem = await db.insert(productCategories).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

shopRouter.put("/categories/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await db
      .update(productCategories)
      .set(req.body)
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
shopRouter.get("/products", async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(products);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

shopRouter.get("/products/:slug", async (req: AuthRequest, res: Response) => {
  try {
    const slugOrId = req.params.slug;
    let result = await db.select().from(products).where(eq(products.slug, slugOrId));
    if (result.length === 0 && !isNaN(Number(slugOrId))) {
      result = await db.select().from(products).where(eq(products.id, Number(slugOrId)));
    }
    if (result.length === 0) return res.status(404).json({ error: "Product not found" });
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

shopRouter.post("/products", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const newItem = await db.insert(products).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

shopRouter.put("/products/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await db
      .update(products)
      .set(req.body)
      .where(eq(products.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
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
