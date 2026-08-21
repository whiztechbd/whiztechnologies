import { db } from "./src/db/index.js";
import { 
  services, productCategories, products, iptvPackages, 
  blogCategories, blogPosts, clients, portfolio 
} from "./src/db/schema.js";

async function seed() {
  console.log("Starting DB seeding...");

  // Seed Services
  const existingServices = await db.select().from(services);
  if (existingServices.length === 0) {
    await db.insert(services).values([
      { name: "Web Development", slug: "web-development", shortDescription: "Custom website design and development.", status: "published", price: 15000, sortOrder: 1 },
      { name: "App Development", slug: "app-development", shortDescription: "iOS and Android app development.", status: "published", price: 25000, sortOrder: 2 },
      { name: "SEO Optimization", slug: "seo-optimization", shortDescription: "Boost your search engine rankings.", status: "published", price: 5000, sortOrder: 3 },
      { name: "Digital Marketing", slug: "digital-marketing", shortDescription: "Social media and content marketing.", status: "published", price: 8000, sortOrder: 4 },
    ]);
    console.log("Services seeded.");
  }

  // Seed Product Categories
  const existingProductCats = await db.select().from(productCategories);
  if (existingProductCats.length === 0) {
    await db.insert(productCategories).values([
      { name: "Electronics", slug: "electronics", description: "Gadgets and tech accessories." },
      { name: "Software", slug: "software", description: "Digital software and licenses." },
      { name: "Hardware", slug: "hardware", description: "Computer parts and peripherals." },
    ]);
    console.log("Product categories seeded.");
  }
  
  const productCats = await db.select().from(productCategories);
  const electronicsId = productCats.find(c => c.slug === "electronics")?.id;
  const softwareId = productCats.find(c => c.slug === "software")?.id;

  // Seed Products
  const existingProducts = await db.select().from(products);
  if (existingProducts.length === 0 && electronicsId && softwareId) {
    await db.insert(products).values([
      { categoryId: electronicsId, name: "Smart Watch", slug: "smart-watch", sku: "SW-01", price: 2500, salePrice: 2100, stock: 50, shortDescription: "A cool smart watch.", status: "published", featuredImage: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=400&h=400" },
      { categoryId: electronicsId, name: "Wireless Earbuds", slug: "wireless-earbuds", sku: "WE-02", price: 1500, stock: 100, shortDescription: "Noise cancelling earbuds.", status: "published", featuredImage: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=400&h=400" },
      { categoryId: softwareId, name: "Antivirus 1 Year", slug: "antivirus-1-year", sku: "AV-01", price: 800, stock: 999, shortDescription: "Protect your PC for 1 year.", status: "published", featuredImage: "https://images.unsplash.com/photo-1563206767-5b18f218e8de?auto=format&fit=crop&q=80&w=400&h=400" },
      { categoryId: softwareId, name: "Premium SaaS Builder", slug: "saas-builder", sku: "SB-01", price: 12000, salePrice: 9999, stock: 10, shortDescription: "Build your own SaaS platform.", status: "published", featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400&h=400" },
    ]);
    console.log("Products seeded.");
  }

  // Seed IPTV Packages
  const existingIptv = await db.select().from(iptvPackages);
  if (existingIptv.length === 0) {
    await db.insert(iptvPackages).values([
      { name: "1 Month Premium", durationMonths: 1, price: 500, originalPrice: 600, description: "Full access for 30 days.", features: '["10,000+ Channels", "VOD Movies & Series", "4K/FHD Quality", "24/7 Support"]', status: "active" },
      { name: "6 Months Premium", durationMonths: 6, price: 2500, originalPrice: 3000, description: "Save big on half-year sub.", features: '["10,000+ Channels", "VOD Movies & Series", "4K/FHD Quality", "24/7 Support", "Anti-Freeze Tech"]', status: "active" },
      { name: "12 Months Premium", durationMonths: 12, price: 4500, originalPrice: 6000, description: "Best value for entire year.", features: '["10,000+ Channels", "VOD Movies & Series", "4K/FHD Quality", "24/7 Support", "Anti-Freeze Tech", "Free Updates"]', status: "active" },
    ]);
    console.log("IPTV packages seeded.");
  }

  // Seed Blog
  const existingBlogCats = await db.select().from(blogCategories);
  if (existingBlogCats.length === 0) {
    await db.insert(blogCategories).values([
      { name: "Technology", slug: "technology" },
      { name: "Business", slug: "business" },
    ]);
    
    const blogCats = await db.select().from(blogCategories);
    const techId = blogCats.find(c => c.slug === "technology")?.id;

    if (techId) {
      await db.insert(blogPosts).values([
        { categoryId: techId, title: "Future of E-commerce in BD", slug: "future-of-ecommerce-bd", content: "E-commerce in Bangladesh is booming...", status: "published", featuredImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800" },
        { categoryId: techId, title: "Why your business needs an App", slug: "why-business-needs-app", content: "Mobile apps increase user engagement significantly...", status: "published", featuredImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=800" },
      ]);
    }
    console.log("Blog categories and posts seeded.");
  }

  // Seed Clients
  const existingClients = await db.select().from(clients);
  if (existingClients.length === 0) {
    await db.insert(clients).values([
      { name: "TechCorp", logoUrl: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=200&h=200", sortOrder: 1 },
      { name: "GlobalTrade", logoUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=200&h=200", sortOrder: 2 },
    ]);
    console.log("Clients seeded.");
  }

  // Seed Portfolio
  const existingPortfolio = await db.select().from(portfolio);
  if (existingPortfolio.length === 0) {
    await db.insert(portfolio).values([
      { title: "E-commerce App for TechCorp", slug: "ecommerce-app-techcorp", clientName: "TechCorp", description: "Built a fully functional multi-vendor app.", featuredImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800" },
      { title: "B2B SaaS Portal", slug: "b2b-saas-portal", clientName: "GlobalTrade", description: "A comprehensive SaaS portal.", featuredImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800" },
    ]);
    console.log("Portfolio seeded.");
  }

  console.log("DB seeding completed successfully!");
  process.exit(0);
}

seed();
