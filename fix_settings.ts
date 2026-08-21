import { db } from "./src/db/index.js";
import { settings } from "./src/db/schema.js";
import { eq } from "drizzle-orm";

async function run() {
  await db.update(settings).set({ value: "Whiz Technologies" }).where(eq(settings.key, "siteName"));
  await db.update(settings).set({ value: "info@whiztechbd.com" }).where(eq(settings.key, "contactEmail"));
  await db.update(settings).set({ value: "Whiz Technologies is Bangladesh's premium E-commerce SaaS builder. We empower entrepreneurs to launch and scale their online stores with cutting-edge tools." }).where(eq(settings.key, "footerAbout"));
  await db.update(settings).set({ value: "🎉 Launch your Dream E-commerce Business Today with Whiz Technologies! Special 20% discount on Enterprise plan." }).where(eq(settings.key, "topBarText"));
  console.log("Settings fixed!");
}
run().catch(console.error);
