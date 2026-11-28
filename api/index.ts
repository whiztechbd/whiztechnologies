import { createApp } from "../src/app.js";
import { ensureDbReady } from "../src/db/index.js";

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

  return app(req, res);
}
