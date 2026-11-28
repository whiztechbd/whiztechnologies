import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { createApp } from "./src/app.js";
import { ensureDbReady } from "./src/db/index.js";

dotenv.config();

async function startServer() {
  const PORT = process.env.PORT || 3000;

  // Run DB migrations
  try {
    await ensureDbReady();
    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Database migration failed:", error);
  }

  const app = createApp();

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT as number, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
