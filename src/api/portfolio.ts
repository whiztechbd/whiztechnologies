import { Router, Request, Response } from "express";
import { db } from "../db/index.js";
import { portfolio, clients } from "../db/schema.js";
import { authenticateToken, requireAdmin } from "./middleware.js";
import { eq } from "drizzle-orm";

export const portfolioRouter = Router();
export const clientsRouter = Router();

// --- Portfolio Routes ---
portfolioRouter.get("/", async (req: Request, res: Response) => {
  try {
    const items = await db.select().from(portfolio);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch portfolio" });
  }
});

portfolioRouter.post("/", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const newItem = await db.insert(portfolio).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create portfolio item" });
  }
});

portfolioRouter.put("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await db
      .update(portfolio)
      .set(req.body)
      .where(eq(portfolio.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update portfolio item" });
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
clientsRouter.get("/", async (req: Request, res: Response) => {
  try {
    const items = await db.select().from(clients);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

clientsRouter.post("/", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const newItem = await db.insert(clients).values(req.body).returning();
    res.status(201).json(newItem[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create client" });
  }
});

clientsRouter.put("/:id", authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await db
      .update(clients)
      .set(req.body)
      .where(eq(clients.id, Number(req.params.id)))
      .returning();
    res.json(updated[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update client" });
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
