import { db } from "./src/db/index.js";
import { settings } from "./src/db/schema.js";
import { eq } from "drizzle-orm";

async function run() {
  const settingsData = await db.select().from(settings).where(eq(settings.key, "heroBanners"));
  if (settingsData.length > 0) {
    const banners = JSON.parse(settingsData[0].value);
    for (const banner of banners) {
      if (banner.subtitle) banner.subtitle = banner.subtitle.replace(/ShopDesh/g, "Whiz Technologies");
    }
    await db.update(settings).set({ value: JSON.stringify(banners) }).where(eq(settings.key, "heroBanners"));
  }
  console.log("Banners fixed!");
}
run().catch(console.error);
