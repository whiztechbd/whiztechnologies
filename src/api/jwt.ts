import crypto from "crypto";

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || RUNTIME_FALLBACK_SECRET;
}
