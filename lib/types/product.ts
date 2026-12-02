export type ProductCategory = "pria" | "wanita" | "unisex";

export type ScentFamily = "amber" | "woody" | "floral" | "citrus" | "spicy";

export interface ProductVariant {
  id: string;
  sizeMl: 30 | 50 | 100;
  priceIdr: number;
  stock: number;
  sku: string;
  scaleMultiplier: number;
  /** Opsional: model 3D khusus per ukuran botol (Fase 2) */
  model_3d_url?: string;
}

export interface ScentNotes {
  top: string[];
  middle: string[];
  base: string[];
}

export interface PerfumeProduct {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  scentFamily: ScentFamily;
  notes: ScentNotes;
  longevity: string;
  sillage: string;
  occasions: string[];
  model_3d_url: string;
  poster_url: string;
  gallery_urls: string[];
  liquid_color: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  createdAt: string;
  variants: ProductVariant[];
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
