import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Users & Authentication
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['super_admin', 'admin', 'customer'] }).default('customer'),
  phone: text('phone'),
  address: text('address'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Services
export const services = sqliteTable('services', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  shortDescription: text('short_description'),
  fullDescription: text('full_description'),
  icon: text('icon'),
  featuredImage: text('featured_image'),
  price: real('price'),
  status: text('status', { enum: ['published', 'draft'] }).default('published'),
  sortOrder: integer('sort_order').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// E-commerce: Products & Categories
export const productCategories = sqliteTable('product_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
});

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').references(() => productCategories.id),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  sku: text('sku').unique(),
  price: real('price').notNull(),
  salePrice: real('sale_price'),
  stock: integer('stock').default(0),
  shortDescription: text('short_description'),
  description: text('description'),
  featuredImage: text('featured_image'),
  isDigital: integer('is_digital').default(0),
  status: text('status', { enum: ['published', 'draft', 'out_of_stock'] }).default('published'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Orders & Cart
export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  orderNumber: text('order_number').notNull().unique(),
  totalAmount: real('total_amount').notNull(),
  status: text('status', { enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] }).default('pending'),
  paymentMethod: text('payment_method'),
  paymentStatus: text('payment_status', { enum: ['unpaid', 'paid', 'failed'] }).default('unpaid'),
  transactionId: text('transaction_id'),
  shippingAddress: text('shipping_address'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').references(() => orders.id).notNull(),
  productId: integer('product_id').references(() => products.id),
  productName: text('product_name').notNull(),
  quantity: integer('quantity').notNull(),
  price: real('price').notNull(),
});

// IPTV System
export const iptvPackages = sqliteTable('iptv_packages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  durationMonths: integer('duration_months').notNull(),
  price: real('price').notNull(),
  originalPrice: real('original_price'),
  description: text('description'),
  features: text('features'), // JSON string
  status: text('status', { enum: ['active', 'inactive'] }).default('active'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const iptvSubscriptions = sqliteTable('iptv_subscriptions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id).notNull(),
  packageId: integer('package_id').references(() => iptvPackages.id),
  orderId: integer('order_id').references(() => orders.id),
  status: text('status', { enum: ['awaiting_activation', 'active', 'expired', 'cancelled'] }).default('awaiting_activation'),
  activationCode: text('activation_code'),
  expiresAt: text('expires_at'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Custom Orders
export const customOrders = sqliteTable('custom_orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id), // Nullable if guest
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  projectType: text('project_type').notNull(), // Web, IPTV, App, etc.
  budgetRange: text('budget_range'),
  requirements: text('requirements'),
  status: text('status', { enum: ['new', 'contacted', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled'] }).default('new'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Blog / CMS
export const blogCategories = sqliteTable('blog_categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
});

export const blogPosts = sqliteTable('blog_posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').references(() => blogCategories.id),
  authorId: integer('author_id').references(() => users.id),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  featuredImage: text('featured_image'),
  status: text('status', { enum: ['published', 'draft'] }).default('draft'),
  seoTitle: text('seo_title'),
  metaDescription: text('meta_description'),
  publishedAt: text('published_at'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Clients & Portfolio
export const clients = sqliteTable('clients', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  logoUrl: text('logo_url').notNull(),
  websiteUrl: text('website_url'),
  sortOrder: integer('sort_order').default(0),
});

export const portfolio = sqliteTable('portfolio', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  clientName: text('client_name'),
  description: text('description'),
  featuredImage: text('featured_image'),
  projectUrl: text('project_url'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Media Library
export const media = sqliteTable('media', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  fileName: text('file_name').notNull(),
  fileUrl: text('file_url').notNull(),
  mimeType: text('mime_type'),
  sizeBytes: integer('size_bytes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Settings (Key-Value)
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value'),
});

// Admin Notifications
export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  isRead: integer('is_read').default(0),
  link: text('link'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const contactMessages = sqliteTable('contact_messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject'),
  message: text('message').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`)
});
