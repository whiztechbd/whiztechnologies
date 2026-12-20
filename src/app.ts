import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import { authRouter } from "./api/auth.js";
import { apiRouter } from "./api/index.js";
import { uploadsDir } from "./api/upload.js";
import { getDbStatus } from "./db/index.js";

dotenv.config();

const configuredOrigins = new Set(
  [
    process.env.APP_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
    "https://whiztechbd.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ].filter((v): v is string => Boolean(v))
);

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  // Create uploads directory if running in a writable local environment
  if (!process.env.VERCEL) {
    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
    } catch (err) {
      console.warn("[App] Could not pre-create uploads directory:", err);
    }
  }

  // Same-origin and configured-origin CORS (no wildcard *)
  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const forwardedHost = req.headers["x-forwarded-host"] || req.headers.host;
      const sameOriginHttps = forwardedHost ? `https://${forwardedHost}` : undefined;
      const sameOriginHttp = forwardedHost ? `http://${forwardedHost}` : undefined;

      if (
        origin &&
        (configuredOrigins.has(origin) || origin === sameOriginHttps || origin === sameOriginHttp)
      ) {
        return callback(null, { origin: true, credentials: true });
      }
      return callback(null, { origin: false });
    })
  );

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Serve uploaded files statically
  app.use("/uploads", express.static(uploadsDir));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ status: "ok", db: getDbStatus() });
  });

  // API Routes
  app.use("/api/auth", authRouter);
  app.use("/api", apiRouter);

  // Prevent unmatched /api requests from hanging in serverless runtimes
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  return app;
}
