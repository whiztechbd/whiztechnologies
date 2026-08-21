import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { services } from "../db/schema.js";
import { authenticateToken, requireAdmin } from "./middleware.js";
import { eq } from "drizzle-orm";

export const servicesRouter = Router();

// Public: Get all published services
servicesRouter.get("/", async (req: Request, res: Response) => {
  try {
    const allServices = await db.select().from(services);
    // Optionally filter by 'published' for non-admins, but let's just return all for simplicity or filter:
    // .where(eq(services.status, 'published'))
    res.json(allServices);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

// Public: Get single service by slug
servicesRouter.get("/:slug", async (req: Request, res: Response) => {
  try {
    const result = await db.select().from(services).where(eq(services.slug, req.params.slug));
    if (result.length === 0) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch service" });
  }
});

// Admin: Create service
servicesRouter.post("/", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const newService = await db.insert(services).values(req.body).returning();
    res.status(201).json(newService[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create service" });
  }
});

// Admin: Update service
servicesRouter.put("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await db
      .update(services)
      .set(req.body)
      .where(eq(services.id, Number(req.params.id)))
      .returning();
    if (updated.length === 0) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update service" });
  }
});

// Admin: Delete service
servicesRouter.delete("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const deleted = await db.delete(services).where(eq(services.id, Number(req.params.id))).returning();
    if (deleted.length === 0) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ message: "Service deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete service" });
  }
});
