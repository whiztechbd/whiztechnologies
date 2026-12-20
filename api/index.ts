import { createApp } from "../src/app.js";
import { ensureDbReady } from "../src/db/index.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

const app = createApp();

export default async function handler(req: any, res: any) {
  await ensureDbReady();

  const rawUrl = req.url || "/";
  const parsed = new URL(rawUrl, "http://localhost");
  const vercelPath = parsed.searchParams.get("__vercel_path");

  if (vercelPath !== null) {
    parsed.searchParams.delete("__vercel_path");
    const cleanQuery = parsed.searchParams.toString();
    const normalizedPath = vercelPath.startsWith("/") ? vercelPath : `/${vercelPath}`;

    if (parsed.pathname === "/api" || parsed.pathname === "/api/" || parsed.pathname === "/") {
      req.url = `/api${normalizedPath}${cleanQuery ? `?${cleanQuery}` : ""}`;
    } else {
      req.url = `${parsed.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`;
    }
  }

  return new Promise<void>((resolve, reject) => {
    res.on("finish", resolve);
    res.on("close", resolve);
    res.on("error", reject);

    app(req, res, (err: any) => {
      if (err) {
        if (!res.headersSent) {
          res.status(500).json({ error: err?.message || "Internal server error" });
        }
        return reject(err);
      }
      if (!res.headersSent) {
        res.status(404).json({ error: "API route not found" });
      }
      resolve();
    });
  });
}

