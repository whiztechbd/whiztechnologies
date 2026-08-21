import { Router, Response } from "express";
import { db } from "../db/index.js";
import { blogPosts, blogCategories } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";
import { eq } from "drizzle-orm";

export const blogRouter = Router();

// --- Categories ---
blogRouter.get("/categories", async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(blogCategories);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

blogRouter.post("/categories", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const newItem = await db.insert(blogCategories).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Posts ---
blogRouter.get("/posts", async (req: AuthRequest, res: Response) => {
  try {
    const items = await db.select().from(blogPosts);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

blogRouter.get("/posts/:slug", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, req.params.slug));
    if (result.length === 0) return res.status(404).json({ error: "Post not found" });
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch post" });
  }
});

blogRouter.post("/posts", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // Inject authorId if available in req.user
    const data = { ...req.body, authorId: req.user?.userId };
    const newItem = await db.insert(blogPosts).values(data).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

blogRouter.put("/posts/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const updated = await db
      .update(blogPosts)
      .set(req.body)
      .where(eq(blogPosts.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

blogRouter.delete("/posts/:id", authenticateToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(blogPosts).where(eq(blogPosts.id, Number(req.params.id)));
    res.json({ message: "Post deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
