import { Router, Request, Response } from "express";
import { asc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { brandOffers } from "../db/schema.js";

export const supermarketRouter = Router();

const AUTO_SYNC_TTL_MS = 30 * 60 * 1000; // Auto-sync every 30 minutes

export interface PartnerBrandConfig {
  brandKey: string;
  brandName: string;
  brandDomain: string;
  storeUrl: string;
  offersFeedUrl: string;
  focusCategory: string;
  tagline: string;
}

export const PARTNER_BRANDS: PartnerBrandConfig[] = [
  {
    brandKey: "daraz",
    brandName: "Daraz",
    brandDomain: "daraz.com.bd",
    storeUrl: "https://www.daraz.com.bd/",
    offersFeedUrl: "https://www.daraz.com.bd/",
    focusCategory: "Electronics",
    tagline: "Flash deals, mall vouchers & nationwide delivery",
  },
  {
    brandKey: "cartup",
    brandName: "CartUp",
    brandDomain: "cartup.com",
    storeUrl: "https://www.cartup.com/",
    offersFeedUrl: "https://www.cartup.com/",
    focusCategory: "Lifestyle",
    tagline: "Daily lifestyle combos, home tech & fast Dhaka shipping",
  },
  {
    brandKey: "ryans",
    brandName: "Ryans.com.bd",
    brandDomain: "ryans.com",
    storeUrl: "https://www.ryans.com/offers",
    offersFeedUrl: "https://www.ryans.com/offers",
    focusCategory: "Computing",
    tagline: "Official laptops, workstations & accessories deals",
  },
  {
    brandKey: "othoba",
    brandName: "Othoba.com",
    brandDomain: "othoba.com",
    storeUrl: "https://www.othoba.com/",
    offersFeedUrl: "https://www.othoba.com/",
    focusCategory: "Home & Kitchen",
    tagline: "Kitchen appliances, groceries & household essentials",
  },
  {
    brandKey: "shwapno",
    brandName: "Shwapno Super Shop",
    brandDomain: "shwapno.com",
    storeUrl: "https://www.shwapno.com/",
    offersFeedUrl: "https://www.shwapno.com/",
    focusCategory: "Groceries",
    tagline: "Fresh produce, pantry staples & weekly super-saver packs",
  },
  {
    brandKey: "startech",
    brandName: "Star Tech",
    brandDomain: "startech.com.bd",
    storeUrl: "https://www.startech.com.bd/special-offers",
    offersFeedUrl: "https://www.startech.com.bd/special-offers",
    focusCategory: "Computing",
    tagline: "Monitors, custom PC builds, audio & gaming specials",
  },
];

interface SeedOfferTemplate {
  offerSlug: string;
  brandKey: string;
  brandName: string;
  brandDomain: string;
  category: string;
  title: string;
  subtitle: string;
  discountBadge: string;
  offerPrice: number | null;
  originalPrice: number | null;
  promoCode: string | null;
  offerUrl: string;
  sortOrder: number;
  supportsLiveLead?: boolean;
}

const DEFAULT_BRAND_OFFERS: SeedOfferTemplate[] = [
  {
    offerSlug: "daraz-flash-audio-smartwatch",
    brandKey: "daraz",
    brandName: "Daraz",
    brandDomain: "daraz.com.bd",
    category: "Electronics",
    title: "Daraz Mall Audio & Smart Wearable Flash Deals",
    subtitle: "Verified discount offers on wireless ANC headphones, smartwatches & portable Bluetooth speakers.",
    discountBadge: "Up to 40% Off",
    offerPrice: 2890,
    originalPrice: 4800,
    promoCode: "DARAZMALL",
    offerUrl: "https://www.daraz.com.bd/",
    sortOrder: 1,
    supportsLiveLead: true,
  },
  {
    offerSlug: "shwapno-fresh-pantry-bundle",
    brandKey: "shwapno",
    brandName: "Shwapno Super Shop",
    brandDomain: "shwapno.com",
    category: "Groceries",
    title: "Shwapno Fresh Harvest & Monthly Pantry Super Saver",
    subtitle: "Seasonal organic produce, cooking oils, dairy & daily household staples with instant branch pickup or delivery.",
    discountBadge: "Save up to 25%",
    offerPrice: 1490,
    originalPrice: 1980,
    promoCode: null,
    offerUrl: "https://www.shwapno.com/",
    sortOrder: 2,
    supportsLiveLead: true,
  },
  {
    offerSlug: "ryans-ultrabook-office-offers",
    brandKey: "ryans",
    brandName: "Ryans.com.bd",
    brandDomain: "ryans.com",
    category: "Computing",
    title: "Ryans Computers Laptop & Workstation Campaign Offers",
    subtitle: "Instant cash discounts and bundle deals on Core Ultra laptops, mechanical keyboards & ergonomic mice.",
    discountBadge: "Up to ৳12,000 Off",
    offerPrice: 64500,
    originalPrice: 72000,
    promoCode: null,
    offerUrl: "https://www.ryans.com/offers",
    sortOrder: 3,
    supportsLiveLead: true,
  },
  {
    offerSlug: "startech-monitor-pc-specials",
    brandKey: "startech",
    brandName: "Star Tech",
    brandDomain: "startech.com.bd",
    category: "Computing",
    title: "Star Tech Special Offers: Monitors, PC Parts & Audio",
    subtitle: "Official warranty price drops on IPS monitors, desktop builds, SSD upgrades & studio headphones.",
    discountBadge: "Special Deal",
    offerPrice: 18900,
    originalPrice: 22500,
    promoCode: null,
    offerUrl: "https://www.startech.com.bd/special-offers",
    sortOrder: 4,
    supportsLiveLead: true,
  },
  {
    offerSlug: "othoba-kitchen-appliances-sale",
    brandKey: "othoba",
    brandName: "Othoba.com",
    brandDomain: "othoba.com",
    category: "Home & Kitchen",
    title: "Othoba.com Smart Kitchen & Home Appliance Mega Savings",
    subtitle: "Coffee makers, electric kettles, blenders, and daily kitchen essentials with express home delivery.",
    discountBadge: "Up to 35% Off",
    offerPrice: 3450,
    originalPrice: 5200,
    promoCode: "OTHOBAHOME",
    offerUrl: "https://www.othoba.com/",
    sortOrder: 5,
    supportsLiveLead: true,
  },
  {
    offerSlug: "cartup-everyday-carry-lifestyle",
    brandKey: "cartup",
    brandName: "CartUp",
    brandDomain: "cartup.com",
    category: "Lifestyle",
    title: "CartUp Everyday Carry, Backpacks & Tech Accessories Drop",
    subtitle: "Curated deals on commuter backpacks, wireless earbuds, power banks & insulated bottles.",
    discountBadge: "Up to 30% Off",
    offerPrice: 1850,
    originalPrice: 2650,
    promoCode: "CARTUPBD",
    offerUrl: "https://www.cartup.com/",
    sortOrder: 6,
    supportsLiveLead: true,
  },
  {
    offerSlug: "daraz-home-appliances-vouchers",
    brandKey: "daraz",
    brandName: "Daraz",
    brandDomain: "daraz.com.bd",
    category: "Home & Kitchen",
    title: "Daraz Home & Kitchen Express Delivery Combos",
    subtitle: "Multi-item cart discounts and bank card cashback offers on home electronics and kitchenware.",
    discountBadge: "Cashback + Voucher",
    offerPrice: 4200,
    originalPrice: 5800,
    promoCode: null,
    offerUrl: "https://www.daraz.com.bd/",
    sortOrder: 7,
  },
  {
    offerSlug: "shwapno-breakfast-snacks-deals",
    brandKey: "shwapno",
    brandName: "Shwapno Super Shop",
    brandDomain: "shwapno.com",
    category: "Groceries",
    title: "Shwapno Buy-More-Save-More Breakfast & Organic Picks",
    subtitle: "Olive oil, rolled oats, fresh fruits, and family beverage packs updated for weekly shoppers.",
    discountBadge: "Weekly Deal",
    offerPrice: 980,
    originalPrice: 1290,
    promoCode: null,
    offerUrl: "https://www.shwapno.com/",
    sortOrder: 8,
  },
  {
    offerSlug: "ryans-peripherals-accessories-combo",
    brandKey: "ryans",
    brandName: "Ryans.com.bd",
    brandDomain: "ryans.com",
    category: "Electronics",
    title: "Ryans Keyboards, Mice & Office Peripherals Offer Zone",
    subtitle: "Bundle savings on mechanical keyboards, wireless mice, SSDs, and official printer supplies.",
    discountBadge: "Bundle Offer",
    offerPrice: 3650,
    originalPrice: 4400,
    promoCode: null,
    offerUrl: "https://www.ryans.com/offers",
    sortOrder: 9,
  },
  {
    offerSlug: "startech-gaming-audio-bundle",
    brandKey: "startech",
    brandName: "Star Tech",
    brandDomain: "startech.com.bd",
    category: "Electronics",
    title: "Star Tech Headsets, Speakers & Creator Gear Discounts",
    subtitle: "Exclusive online pricing on studio monitors, streaming mics, and RGB mechanical gear.",
    discountBadge: "Online Exclusive",
    offerPrice: 5400,
    originalPrice: 6800,
    promoCode: null,
    offerUrl: "https://www.startech.com.bd/special-offers",
    sortOrder: 10,
  },
  {
    offerSlug: "othoba-daily-groceries-superstore",
    brandKey: "othoba",
    brandName: "Othoba.com",
    brandDomain: "othoba.com",
    category: "Groceries",
    title: "Othoba Supermarket Daily Cooking & Household Value Packs",
    subtitle: "Combo savings on rice, spices, cleaning essentials & personal care items across Bangladesh.",
    discountBadge: "Combo Saver",
    offerPrice: 1250,
    originalPrice: 1650,
    promoCode: null,
    offerUrl: "https://www.othoba.com/",
    sortOrder: 11,
  },
  {
    offerSlug: "cartup-smart-gadgets-deals",
    brandKey: "cartup",
    brandName: "CartUp",
    brandDomain: "cartup.com",
    category: "Electronics",
    title: "CartUp Smart Gadgets, Power Banks & Audio Essentials",
    subtitle: "Authentic tech accessories, fast chargers, and portable speakers with verified seller warranty.",
    discountBadge: "Up to 32% Off",
    offerPrice: 2150,
    originalPrice: 3150,
    promoCode: null,
    offerUrl: "https://www.cartup.com/",
    sortOrder: 12,
  },
];

let syncInFlight: Promise<{ liveSyncedCount: number; totalOffers: number }> | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractMetaContent(html: string, attrName: string, attrValue: string): string | null {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]*${attrName}=["']${escaped}["'][^>]*content=["']([^"']+)["'][^>]*>`, "i"),
    new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*${attrName}=["']${escaped}["'][^>]*>`, "i"),
  ];

  for (const regex of patterns) {
    const match = html.match(regex);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]);
    }
  }
  return null;
}

function resolveValidImageUrl(rawUrl: string | null, baseUrl: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("data:") || /\.ico(\?|$)/i.test(trimmed)) {
    return null;
  }
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

function extractDiscountBadge(text: string): string | null {
  const pctMatch = text.match(/(\d{1,2}\s*%\s*(?:off|discount|ছাড়))/i);
  if (pctMatch?.[1]) {
    return pctMatch[1].replace(/\s+/g, " ").trim();
  }
  const tkMatch = text.match(/(?:save|off|discount)\s*(?:up\s*to\s*)?(?:৳|tk\.?|bdt)\s*[\d,]+/i);
  if (tkMatch?.[0]) {
    return tkMatch[0].trim();
  }
  return null;
}

async function fetchBrandLiveMeta(brand: PartnerBrandConfig): Promise<{
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  discountBadge?: string;
  ok: boolean;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(brand.offersFeedUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!response.ok) {
      return { ok: false };
    }

    const html = await response.text();
    const headChunk = html.slice(0, 60000);

    const ogTitle =
      extractMetaContent(headChunk, "property", "og:title") ||
      extractMetaContent(headChunk, "name", "twitter:title");
    const pageTitleMatch = headChunk.match(/<title[^>]*>([^<]+)<\/title>/i);
    const rawTitle = ogTitle || (pageTitleMatch?.[1] ? decodeHtmlEntities(pageTitleMatch[1]) : null);

    const ogDesc =
      extractMetaContent(headChunk, "property", "og:description") ||
      extractMetaContent(headChunk, "name", "description") ||
      extractMetaContent(headChunk, "name", "twitter:description");

    const ogImage = resolveValidImageUrl(
      extractMetaContent(headChunk, "property", "og:image") ||
        extractMetaContent(headChunk, "name", "twitter:image"),
      brand.offersFeedUrl
    );

    const combinedText = `${rawTitle || ""} ${ogDesc || ""}`;
    const detectedBadge = extractDiscountBadge(combinedText);

    const cleanTitle =
      rawTitle &&
      rawTitle.length >= 10 &&
      !/just a moment|attention required|access denied|cloudflare|403|404/i.test(rawTitle)
        ? rawTitle.slice(0, 110)
        : undefined;

    const cleanSubtitle =
      ogDesc &&
      ogDesc.length >= 20 &&
      !/enable javascript|cookies|cloudflare/i.test(ogDesc)
        ? ogDesc.slice(0, 180)
        : undefined;

    return {
      ok: Boolean(cleanTitle || cleanSubtitle || ogImage),
      title: cleanTitle,
      subtitle: cleanSubtitle,
      imageUrl: ogImage || undefined,
      discountBadge: detectedBadge || undefined,
    };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timeout);
  }
}

async function ensureSeedOffers(): Promise<void> {
  const existing = await db.select().from(brandOffers);
  if (existing.length > 0) return;

  const nowIso = new Date().toISOString();
  for (const seed of DEFAULT_BRAND_OFFERS) {
    await db
      .insert(brandOffers)
      .values({
        offerSlug: seed.offerSlug,
        brandKey: seed.brandKey,
        brandName: seed.brandName,
        brandDomain: seed.brandDomain,
        category: seed.category,
        title: seed.title,
        subtitle: seed.subtitle,
        discountBadge: seed.discountBadge,
        offerPrice: seed.offerPrice,
        originalPrice: seed.originalPrice,
        promoCode: seed.promoCode,
        imageUrl: null,
        offerUrl: seed.offerUrl,
        isLiveSynced: 0,
        syncedAt: nowIso,
        sortOrder: seed.sortOrder,
      })
      .onConflictDoNothing();
  }
}

export async function syncSupermarketOffers(forceLiveProbe = true): Promise<{
  liveSyncedCount: number;
  totalOffers: number;
}> {
  if (syncInFlight) {
    return syncInFlight;
  }

  syncInFlight = (async () => {
    await ensureSeedOffers();

    const nowIso = new Date().toISOString();
    let liveSyncedCount = 0;

    if (forceLiveProbe) {
      const liveResults = await Promise.all(
        PARTNER_BRANDS.map(async (brand) => ({
          brand,
          meta: await fetchBrandLiveMeta(brand),
        }))
      );

      for (const { brand, meta } of liveResults) {
        const leadSeed = DEFAULT_BRAND_OFFERS.find(
          (item) => item.brandKey === brand.brandKey && item.supportsLiveLead
        );
        if (!leadSeed) continue;

        if (meta.ok) {
          liveSyncedCount += 1;
        }

        await db
          .update(brandOffers)
          .set({
            title: meta.title || leadSeed.title,
            subtitle: meta.subtitle || leadSeed.subtitle,
            discountBadge: meta.discountBadge || leadSeed.discountBadge,
            imageUrl: meta.imageUrl || null,
            isLiveSynced: meta.ok ? 1 : 0,
            syncedAt: nowIso,
          })
          .where(eq(brandOffers.offerSlug, leadSeed.offerSlug));
      }

      // Stamp remaining curated partner feeds with current sync cycle timestamp
      await db.update(brandOffers).set({ syncedAt: nowIso });
    }

    const allOffers = await db
      .select()
      .from(brandOffers)
      .orderBy(asc(brandOffers.sortOrder), asc(brandOffers.id));

    return {
      liveSyncedCount,
      totalOffers: allOffers.length,
    };
  })().finally(() => {
    syncInFlight = null;
  });

  return syncInFlight;
}

supermarketRouter.get("/offers", async (_req: Request, res: Response) => {
  try {
    await ensureSeedOffers();

    let offers = await db
      .select()
      .from(brandOffers)
      .orderBy(asc(brandOffers.sortOrder), asc(brandOffers.id));

    const latestSyncedAt = offers.reduce<string | null>((latest, item) => {
      if (!item.syncedAt) return latest;
      if (!latest || item.syncedAt > latest) return item.syncedAt;
      return latest;
    }, null);

    const lastSyncMs = latestSyncedAt ? Date.parse(latestSyncedAt) : 0;
    const isStale = !lastSyncMs || Number.isNaN(lastSyncMs) || Date.now() - lastSyncMs > AUTO_SYNC_TTL_MS;

    if (isStale) {
      await syncSupermarketOffers(true);
      offers = await db
        .select()
        .from(brandOffers)
        .orderBy(asc(brandOffers.sortOrder), asc(brandOffers.id));
    }

    const finalSyncedAt = offers.reduce<string | null>((latest, item) => {
      if (!item.syncedAt) return latest;
      if (!latest || item.syncedAt > latest) return item.syncedAt;
      return latest;
    }, null);

    const liveBrandsCount = new Set(
      offers.filter((o) => o.isLiveSynced === 1).map((o) => o.brandKey)
    ).size;

    res.json({
      offers,
      brands: PARTNER_BRANDS,
      lastSyncedAt: finalSyncedAt || new Date().toISOString(),
      autoSyncIntervalMinutes: 30,
      liveSyncedBrandsCount: liveBrandsCount,
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Failed to fetch supermarket offers" });
  }
});

supermarketRouter.post("/sync", async (_req: Request, res: Response) => {
  try {
    const syncResult = await syncSupermarketOffers(true);
    const offers = await db
      .select()
      .from(brandOffers)
      .orderBy(asc(brandOffers.sortOrder), asc(brandOffers.id));

    const finalSyncedAt = offers.reduce<string | null>((latest, item) => {
      if (!item.syncedAt) return latest;
      if (!latest || item.syncedAt > latest) return item.syncedAt;
      return latest;
    }, null);

    res.json({
      offers,
      brands: PARTNER_BRANDS,
      lastSyncedAt: finalSyncedAt || new Date().toISOString(),
      autoSyncIntervalMinutes: 30,
      liveSyncedBrandsCount: syncResult.liveSyncedCount,
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Failed to sync brand offers" });
  }
});
