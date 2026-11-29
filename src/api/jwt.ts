import crypto from "crypto";
import fs from "fs";
import path from "path";

let cachedFallbackSecret: string | null = null;

function getPersistentFallbackSecret(): string {
  if (cachedFallbackSecret) {
    return cachedFallbackSecret;
  }

  const secretFilePath = path.resolve(process.cwd(), ".jwt-secret");
  try {
    if (fs.existsSync(secretFilePath)) {
      const existing = fs.readFileSync(secretFilePath, "utf8").trim();
      if (existing.length >= 32) {
        cachedFallbackSecret = existing;
        return existing;
      }
    }

    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretFilePath, generated, { mode: 0o600 });
    cachedFallbackSecret = generated;
    return generated;
  } catch {
    cachedFallbackSecret = crypto.randomBytes(32).toString("hex");
    return cachedFallbackSecret;
  }
}

export function getJwtSecret(): string {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret) {
    return envSecret;
  }
  return getPersistentFallbackSecret();
}
