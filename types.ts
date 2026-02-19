
export type ProductVariant = {
  id: string;
  size: string; // e.g., "10/20", "20/30", "XL"
};

export type Category = 'Fish' | 'Shrimp' | 'Crab' | 'Lobster' | 'Other';

export interface Product {
  id: string;
  name: string;
  category: Category;
  variants: ProductVariant[];
  imageUrl?: string;
}

export type TransactionType = 'INWARD' | 'OUTWARD';

export interface Transaction {
  id: string;
  batchId?: string; // Groups transactions from the same submission
  date: string;
  partyName: string;
  productId: string;
  variantId: string;
  weightKg: number;
  cartons: number;
  type: TransactionType;
  store: 'Store 1' | 'Store 2' | 'ABC Store';
  proofUrl?: string;
}

export interface StockSummary {
  productId: string;
  productName: string;
  category: Category;
  variantId: string;
  size: string;
  store: string;
  totalWeight: number;
  totalCartons: number;
}

// Raw Purchase Tracker - Updated to include variantId
export interface SeafoodPurchase {
  id: string;
  date: string;
  supplierName: string;
  productId: string;
  variantId: string;
  weightKg: number;
}

// New Packing Types
export interface PackingProduct {
  id: string;
  name: string;
  imageUrl?: string;
}

export interface PackingTransaction {
  id: string;
  date: string;
  productId: string;
  type: TransactionType;
  qty: number;
  source: string; // Supplier for Inward, Reference for Outward
  store: 'ST Factory' | 'ABC Factory';
  proofUrl?: string;
}

// Tunnel / Process Types
export interface ProcessEntry {
  id: string;
  date: string;
  productId: string;
  weightKg: number;
  status: 'PROCESSING' | 'COMPLETED';
  remarks?: string;
}

// Planning Types
export interface PlannedItem {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  size: string;
  weightKg: number;
  cartons: number; 
  store: string; 
}

// Simplified Party Management
export interface Party {
  id: string;
  name: string;
}
