import { db } from './src/db/index.js';
import { 
  services, products, productCategories, portfolio, clients, blogPosts, blogCategories, settings, users, orderItems, orders
} from './src/db/schema.js';
import { inArray } from 'drizzle-orm';

async function seed() {
  console.log("Seeding database with Whiz Technologies premium content...");

  // Seed Settings
  const defaultSettings = [
    { key: 'siteName', value: 'Whiz Technologies SaaS Builder' },
    { key: 'contactEmail', value: 'contact@shopdesh.com' },
    { key: 'contactPhone', value: '+880 1812 345678' },
    { key: 'contactAddress', value: 'Gulshan 2, Dhaka, Bangladesh' },
    { key: 'facebookUrl', value: 'https://facebook.com' },
    { key: 'twitterUrl', value: 'https://twitter.com' },
    { key: 'linkedinUrl', value: 'https://linkedin.com' },
    { key: 'topBarEnabled', value: 'true' },
    { key: 'topBarText', value: '🎉 Launch your Dream E-commerce Business Today with Whiz Technologies! Special 20% discount on Enterprise plan.' },
    { key: 'shippingDhaka', value: '60' },
    { key: 'shippingOutside', value: '120' },
    { key: 'paymentBkash', value: 'true' },
    { key: 'paymentNagad', value: 'true' },
    { key: 'paymentSslcommerz', value: 'true' },
    { key: 'paymentCod', value: 'true' },
    { key: 'footerAbout', value: "Whiz Technologies is Bangladesh's premium E-commerce SaaS builder. We empower entrepreneurs to launch and scale their online stores with cutting-edge tools." },
    { key: 'heroBanners', value: JSON.stringify([
      {
        id: 'b1',
        title: 'Build Your Dream E-Commerce Store',
        subtitle: 'Whiz Technologies provides everything you need to start, run, and grow your online business in Bangladesh.',
        imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2015&q=80',
        buttonText: 'Start Your Free Trial',
        buttonLink: '/register'
      },
      {
        id: 'b2',
        title: 'Integrated Payment Gateways',
        subtitle: 'Accept payments seamlessly via bKash, Nagad, and SSLCommerz straight out of the box.',
        imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80',
        buttonText: 'Explore Features',
        buttonLink: '/services'
      },
      {
        id: 'b3',
        title: 'Scale Your Business Faster',
        subtitle: 'Mobile-first design, lightning-fast performance, and built-in SEO tools for maximum conversion.',
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        buttonText: 'View Pricing',
        buttonLink: '/products'
      }
    ])}
  ];

  for (const s of defaultSettings) {
    await db.insert(settings)
      .values(s)
      .onConflictDoUpdate({ target: settings.key, set: { value: s.value } });
  }

  // Clear data safely
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(blogPosts);
  await db.delete(blogCategories);
  await db.delete(products);
  await db.delete(productCategories);
  await db.delete(portfolio);
  await db.delete(services);
  await db.delete(clients);

  // Seed Clients
  await db.insert(clients).values([
    { name: 'Daraz BD', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/Daraz_logo_color.png', sortOrder: 1 },
    { name: 'Pathao', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Pathao_Logo.svg', sortOrder: 2 },
    { name: 'Chaldal', logoUrl: 'https://chaldal.com/asset/Egg.ChaldalWeb.Fabric/Egg.ChaldalWeb/1.0.119/Default/components/header/Header/images/logo-small.png', sortOrder: 3 },
    { name: 'Walton', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Walton_Group_Logo.svg/1024px-Walton_Group_Logo.svg.png', sortOrder: 4 },
  ]);

  // Seed Services
  await db.insert(services).values([
    {
      name: 'E-commerce SaaS Platform',
      slug: 'ecommerce-saas',
      shortDescription: 'All-in-one platform to build, manage, and scale your online store.',
      fullDescription: 'Whiz Technologies is a fully managed cloud solution. Get inventory management, advanced analytics, custom domain support, and built-in local payment gateways (bKash, Nagad, SSLCommerz).',
      icon: 'Monitor',
      featuredImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
      price: 25000,
      status: 'published'
    },
    {
      name: 'Custom Enterprise Software',
      slug: 'enterprise-software',
      shortDescription: 'Tailor-made software solutions to automate your business operations.',
      fullDescription: 'From custom ERPs to HR Management systems, we build scalable and secure enterprise software tailored to your specific workflows and business needs.',
      icon: 'Code',
      featuredImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
      price: 150000,
      status: 'published'
    },
    {
      name: 'Digital Marketing & SEO',
      slug: 'digital-marketing',
      shortDescription: 'Drive targeted traffic and increase sales with data-driven marketing.',
      fullDescription: 'Comprehensive digital marketing strategies including Search Engine Optimization (SEO), Social Media Marketing (SMM), and Pay-Per-Click (PPC) advertising tailored for the Bangladeshi market.',
      icon: 'TrendingUp',
      featuredImage: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80',
      price: 15000,
      status: 'published'
    }
  ]);

  // Seed Product Categories
  const cat = await db.insert(productCategories).values([
    { name: 'SaaS Subscriptions', slug: 'saas', description: 'Monthly/Yearly SaaS plans' },
    { name: 'Ready Software', slug: 'ready-software', description: 'One-time purchase software' }
  ]).returning();

  // Seed Products
  await db.insert(products).values([
    {
      categoryId: cat[0].id,
      name: 'Whiz Technologies Basic Plan (Yearly)',
      slug: 'shopdesh-basic',
      sku: 'SD-BASIC-1Y',
      price: 12000,
      salePrice: 10000,
      stock: 999,
      shortDescription: 'Perfect for new businesses. Up to 500 products, bKash & Nagad integration.',
      description: 'Start your e-commerce journey with the Basic plan. Includes a free sub-domain (.shopdesh.com), standard themes, bKash/Nagad manual integration, up to 500 products, and standard support.',
      featuredImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      status: 'published'
    },
    {
      categoryId: cat[0].id,
      name: 'Whiz Technologies Pro Plan (Yearly)',
      slug: 'shopdesh-pro',
      sku: 'SD-PRO-1Y',
      price: 25000,
      salePrice: 20000,
      stock: 999,
      shortDescription: 'For growing brands. Custom domain, unlimited products, SSLCommerz.',
      description: 'The Pro plan includes everything in Basic, plus Custom Domain integration, Unlimited Products, Automated SSLCommerz/bKash API integrations, advanced analytics, and priority 24/7 support.',
      featuredImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      status: 'published'
    },
    {
      categoryId: cat[1].id,
      name: 'Smart POS System (Offline)',
      slug: 'smart-pos',
      sku: 'SD-POS-01',
      price: 15000,
      salePrice: null,
      stock: 50,
      shortDescription: 'Desktop Point of Sale software for retail shops and supershops.',
      description: 'Robust POS system with barcode scanner support, inventory management, daily sales reporting, and invoice printing capabilities. One-time installation charge.',
      featuredImage: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      status: 'published'
    }
  ]);

  // Seed Blog Categories
  const bCat = await db.insert(blogCategories).values([
    { name: 'E-commerce Tips', slug: 'ecommerce-tips' },
    { name: 'Company News', slug: 'news' }
  ]).returning();

  // Try to find admin user for blog post
  const adminUsers = await db.select().from(users).where(inArray(users.role, ['admin', 'super_admin'])).limit(1);
  const authorId = adminUsers.length > 0 ? adminUsers[0].id : null;

  await db.insert(blogPosts).values([
    {
      categoryId: bCat[0].id,
      authorId: authorId,
      title: 'How to Start an E-Commerce Business in Bangladesh',
      slug: 'start-ecommerce-bangladesh',
      content: '<p>Starting an e-commerce business in Bangladesh has never been easier. With platforms like Whiz Technologies, you can launch a store within minutes.</p><h3>1. Choose Your Niche</h3><p>Identify products that are in high demand but have low competition.</p><h3>2. Set up Payment Gateways</h3><p>Customers prefer bKash and Cash on Delivery. Make sure your site supports them.</p><h3>3. Reliable Logistics</h3><p>Partner with courier services like Pathao or Steadfast to ensure timely deliveries across the country.</p>',
      featuredImage: 'https://images.unsplash.com/photo-1661956602116-aa6865609028?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      status: 'published',
      publishedAt: new Date().toISOString()
    },
    {
      categoryId: bCat[0].id,
      authorId: authorId,
      title: 'Top 5 Strategies to Increase Your Online Sales',
      slug: 'increase-online-sales',
      content: '<p>Driving traffic to your store is just the beginning. You need to convert that traffic into paying customers.</p><ul><li><strong>High-Quality Images:</strong> Clear photos build trust.</li><li><strong>Clear Product Descriptions:</strong> Detail the benefits, not just features.</li><li><strong>Smooth Checkout:</strong> A complicated checkout process leads to cart abandonment.</li></ul>',
      featuredImage: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      status: 'published',
      publishedAt: new Date().toISOString()
    }
  ]);

  // Seed Portfolio Projects
  await db.insert(portfolio).values([
    {
      title: 'TechGadgets E-Commerce',
      slug: 'techgadgets',
      clientName: 'TechGadgets BD',
      description: 'A fully responsive electronic gadget store with integrated local payments and multi-warehouse inventory management.',
      featuredImage: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      projectUrl: 'https://example.com'
    },
    {
      title: 'DeshiFashion Boutique',
      slug: 'deshifashion',
      clientName: 'DeshiFashion',
      description: 'A visually stunning online clothing boutique featuring custom sizing charts and Instagram feed integration.',
      featuredImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      projectUrl: 'https://example.com'
    },
    {
      title: 'HealthyBites Organic',
      slug: 'healthybites',
      clientName: 'HealthyBites',
      description: 'Grocery and organic food delivery app with recurring subscriptions and delivery slots.',
      featuredImage: 'https://images.unsplash.com/photo-1506617420156-8e4536971650?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      projectUrl: 'https://example.com'
    }
  ]);

  console.log("Database seeded successfully!");
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
