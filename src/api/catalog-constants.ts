export interface FixedCatalogPackage {
  productId: number;
  name: string;
  price: number;
  isDigital: boolean;
}

export const CARE_PLANS_CATALOG: FixedCatalogPackage[] = [
  {
    productId: 20001,
    name: 'Care Plan: Starter Maintenance (Monthly)',
    price: 2500,
    isDigital: true,
  },
  {
    productId: 20002,
    name: 'Care Plan: Growth Hosting & Security (Monthly)',
    price: 5500,
    isDigital: true,
  },
  {
    productId: 20003,
    name: 'Care Plan: Enterprise Priority Retainer (Monthly)',
    price: 12000,
    isDigital: true,
  },
];

export const ADDON_BUNDLES_CATALOG: FixedCatalogPackage[] = [
  {
    productId: 21001,
    name: 'Add-On: Installation, Configuration & Priority Support',
    price: 1500,
    isDigital: true,
  },
  {
    productId: 21002,
    name: 'Add-On: 1-Year Speed, SSL & Security Care Bundle',
    price: 3500,
    isDigital: true,
  },
];

export const CONSULTATION_TIERS: Array<{
  id: string;
  name: string;
  duration: string;
  fee: number;
}> = [
  {
    id: 'discovery',
    name: 'Discovery Call (Free)',
    duration: '15 Minutes',
    fee: 0,
  },
  {
    id: 'ecommerce_audit',
    name: 'E-Commerce & SaaS Strategy Audit',
    duration: '60 Minutes',
    fee: 1000,
  },
  {
    id: 'architecture',
    name: 'Technical Architecture & POS Consultation',
    duration: '60 Minutes',
    fee: 1500,
  },
];

export function findFixedCatalogPackage(productId: number): FixedCatalogPackage | undefined {
  return [...CARE_PLANS_CATALOG, ...ADDON_BUNDLES_CATALOG].find(
    (item) => item.productId === productId
  );
}
