import { createApp } from "../src/app.js";
import { ensureDbReady } from "../src/db/index.js";

const app = createApp();

export default async function handler(req: any, res: any) {
  await ensureDbReady();
  return app(req, res);
}
