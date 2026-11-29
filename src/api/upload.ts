import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { media } from "../db/schema.js";
import { authenticateToken, requireAdmin, AuthRequest } from "./middleware.js";

const router = Router();

export const uploadsDir = process.env.VERCEL
  ? path.join("/tmp", "uploads")
  : path.join(process.cwd(), "uploads");

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/svg+xml",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB limit for DB-backed media persistence
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG, JPG, WEBP, GIF, ICO, or SVG images are allowed"));
    }
  },
});

// Admin-only upload route (persisted in DB media table so uploads survive restarts & serverless deployments)
router.post("/", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  upload.single("file")(req, res, async (err: any) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Invalid file upload" });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const rawExt = path.extname(req.file.originalname).toLowerCase();
      const safeExt = /^[a-z0-9.]+$/.test(rawExt) ? rawExt : ".png";
      const fileName = `${uuidv4()}${safeExt}`;
      const mimeType = req.file.mimetype.toLowerCase();
      const base64DataUrl = `data:${mimeType};base64,${req.file.buffer.toString("base64")}`;

      await db.insert(media).values({
        fileName,
        fileUrl: base64DataUrl,
        mimeType,
        sizeBytes: req.file.size,
      });

      // Best-effort local disk copy for compatibility
      try {
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(path.join(uploadsDir, fileName), req.file.buffer);
      } catch {
        // Ignore if filesystem is ephemeral/read-only
      }

      res.json({ url: `/api/upload/media/${fileName}` });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });
});

// Public route to serve DB-persisted media images
router.get("/media/:fileName", async (req: Request, res: Response) => {
  try {
    const fileName = path.basename(String(req.params.fileName || ""));
    if (!fileName) {
      return res.status(400).json({ error: "Invalid file name" });
    }

    const record = await db
      .select()
      .from(media)
      .where(eq(media.fileName, fileName))
      .get();

    if (!record || !record.fileUrl) {
      return res.status(404).json({ error: "Media file not found" });
    }

    const match = record.fileUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return res.status(404).json({ error: "Invalid stored media format" });
    }

    const mimeType = record.mimeType || match[1] || "application/octet-stream";
    const buffer = Buffer.from(match[2], "base64");

    res.setHeader("Content-Type", mimeType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    if (mimeType === "image/svg+xml") {
      res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    }
    res.send(buffer);
  } catch (error) {
    console.error("Serve media error:", error);
    res.status(500).json({ error: "Failed to load media" });
  }
});

export const uploadRouter = router;
