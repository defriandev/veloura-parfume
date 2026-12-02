import { SEED_PRODUCTS } from "@/lib/data/products";
import { readDb } from "@/lib/server/db";
import type { PerfumeProduct, ProductVariant } from "@/lib/types/product";

interface MedusaStoreVariant {
  id: string;
  title?: string;
  sku?: string;
  inventory_quantity?: number;
  calculated_price?: {
    calculated_amount?: number;
  };
}

interface MedusaStoreProduct {
  id: string;
  title: string;
  handle: string;
  subtitle?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  created_at?: string;
  metadata?: Record<string, unknown> | null;
  variants?: MedusaStoreVariant[];
}

function mapMedusaProduct(raw: MedusaStoreProduct): PerfumeProduct | null {
  const meta = raw.metadata || {};
  const fallback = SEED_PRODUCTS.find((p) => p.slug === raw.handle);

  const modelUrl =
    typeof meta.model_3d_url === "string"
      ? meta.model_3d_url
      : fallback?.model_3d_url || "/models/veloura-sample.glb";
  const posterUrl =
    typeof meta.poster_url === "string"
      ? meta.poster_url
      : raw.thumbnail || fallback?.poster_url || "/images/products/ambre-nocturne.png";

  const variants: ProductVariant[] =
    raw.variants && raw.variants.length > 0
      ? raw.variants.map((v, i) => {
          const parsedMl = parseInt(v.title || "", 10);
          const sizeMl =
            parsedMl === 30 || parsedMl === 50 || parsedMl === 100
              ? parsedMl
              : ([30, 50, 100][i] as 30 | 50 | 100) || 50;
          return {
            id: v.id,
            sizeMl,
            priceIdr:
              v.calculated_price?.calculated_amount ?? fallback?.variants[i]?.priceIdr ?? 890000,
            stock: v.inventory_quantity ?? 15,
            sku: v.sku || `VLR-${raw.handle.slice(0, 3).toUpperCase()}-${sizeMl}`,
            scaleMultiplier: sizeMl === 30 ? 0.9 : sizeMl === 100 ? 1.1 : 1.0,
          };
        })
      : fallback?.variants || [];

  if (variants.length === 0) return null;

  return {
    id: raw.id,
    name: raw.title,
    slug: raw.handle,
    subtitle: raw.subtitle || fallback?.subtitle || "Extrait de Parfum",
    description: raw.description || fallback?.description || "",
    category: (meta.category as PerfumeProduct["category"]) || fallback?.category || "unisex",
    scentFamily:
      (meta.scent_family as PerfumeProduct["scentFamily"]) || fallback?.scentFamily || "amber",
    notes: (meta.notes as PerfumeProduct["notes"]) ||
      fallback?.notes || { top: [], middle: [], base: [] },
    longevity:
      typeof meta.longevity === "string" ? meta.longevity : fallback?.longevity || "8–10 jam",
    sillage: typeof meta.sillage === "string" ? meta.sillage : fallback?.sillage || "Sedang",
    occasions: Array.isArray(meta.occasions)
      ? (meta.occasions as string[])
      : fallback?.occasions || ["Sepanjang Hari"],
    model_3d_url: modelUrl,
    poster_url: posterUrl,
    gallery_urls: fallback?.gallery_urls || [posterUrl],
    liquid_color:
      typeof meta.liquid_color === "string"
        ? meta.liquid_color
        : fallback?.liquid_color || "#C87D32",
    isFeatured: Boolean(meta.is_featured ?? fallback?.isFeatured),
    isBestSeller: Boolean(meta.is_best_seller ?? fallback?.isBestSeller),
    createdAt: raw.created_at || fallback?.createdAt || new Date().toISOString(),
    variants,
  };
}

/**
 * Mengambil daftar produk dari Medusa.js Store API.
 * Jika server Medusa belum aktif atau belum dikonfigurasi, otomatis
 * menggunakan seed data 6 produk parfum contoh agar aplikasi tetap berjalan.
 */
export async function getProducts(): Promise<PerfumeProduct[]> {
  const baseUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

  if (!baseUrl || !publishableKey) {
    return readDb().products;
  }

  try {
    const res = await fetch(`${baseUrl}/store/products?limit=50`, {
      headers: {
        "x-publishable-api-key": publishableKey,
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) return readDb().products;

    const json = (await res.json()) as { products?: MedusaStoreProduct[] };
    const mapped = (json.products || [])
      .map(mapMedusaProduct)
      .filter((p): p is PerfumeProduct => p !== null);

    return mapped.length > 0 ? mapped : readDb().products;
  } catch {
    return readDb().products;
  }
}

export async function getProductBySlug(slug: string): Promise<PerfumeProduct | undefined> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getRelatedProducts(
  currentSlug: string,
  limit = 3
): Promise<PerfumeProduct[]> {
  const products = await getProducts();
  return products.filter((p) => p.slug !== currentSlug).slice(0, limit);
}
