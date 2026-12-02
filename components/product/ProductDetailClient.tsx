"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatIdr, type PerfumeProduct } from "@/lib/types/product";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { LineReveal } from "@/components/ui/LineReveal";
import { ScentPyramid } from "./ScentPyramid";
import { ProductReviews } from "./ProductReviews";
import { ProductCard } from "@/components/catalog/ProductCard";

const ProductViewer3D = dynamic(
  () => import("@/components/three/ProductViewer3D").then((mod) => mod.ProductViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[4/5] w-full items-center justify-center border border-border-subtle bg-surface sm:aspect-square">
        <span className="font-mono text-xs text-muted">Menyiapkan viewer 3D...</span>
      </div>
    ),
  }
);

interface ProductDetailClientProps {
  product: PerfumeProduct;
  relatedProducts: PerfumeProduct[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[1] || product.variants[0]
  );
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [addedNotice, setAddedNotice] = useState(false);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const addItem = useCartStore((state) => state.addItem);
  const wishlistSlugs = useWishlistStore((s) => s.slugs);
  const toggleWishlist = useWishlistStore((s) => s.toggleSlug);
  const isWishlisted = isClient && wishlistSlugs.includes(product.slug);

  const handleAddToCart = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variantId: selectedVariant.id,
        sizeMl: selectedVariant.sizeMl,
        priceIdr: selectedVariant.priceIdr,
        posterUrl: product.poster_url,
      },
      qty
    );
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-8 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <Link
          href="/produk"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Katalog
        </Link>
        <span className="font-mono text-xs capitalize text-muted">
          {product.category} / {product.scentFamily}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Kolom Visual 3D + Galeri 2D */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          {viewMode === "3d" ? (
            <ProductViewer3D
              modelUrl={selectedVariant.model_3d_url || product.model_3d_url}
              posterUrl={product.poster_url}
              alt={product.name}
              liquidColor={product.liquid_color}
              scaleMultiplier={selectedVariant.scaleMultiplier}
            />
          ) : (
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-border-subtle bg-surface sm:aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.poster_url}
                alt={`${product.name} — Galeri 2D`}
                className="h-full w-full object-contain p-8"
              />
            </div>
          )}

          {/* Switcher Viewer 3D / Galeri Foto 2D */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`border px-3 py-2 font-mono text-xs transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                viewMode === "3d"
                  ? "border-foreground bg-surface-elevated text-foreground"
                  : "border-border-subtle bg-surface text-muted hover:text-foreground"
              }`}
            >
              Tampilan 3D Interaktif
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`border px-3 py-2 font-mono text-xs transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                viewMode === "2d"
                  ? "border-foreground bg-surface-elevated text-foreground"
                  : "border-border-subtle bg-surface text-muted hover:text-foreground"
              }`}
            >
              Foto Studio 2D
            </button>
          </div>
        </div>

        {/* Kolom Informasi Produk */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="space-y-3">
            <span className="block font-mono text-xs" style={{ color: product.liquid_color }}>
              {product.subtitle}
            </span>
            <h1 className="font-serif text-4xl leading-[1.02] tracking-[-0.02em] text-foreground sm:text-5xl">
              <LineReveal>{product.name}</LineReveal>
            </h1>
            <p className="font-mono text-xl text-foreground">
              {formatIdr(selectedVariant.priceIdr)}
            </p>
            <p className="text-sm leading-relaxed text-muted">{product.description}</p>
          </div>

          {/* Pilihan Ukuran */}
          <div className="border-t border-border-subtle pt-5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-muted">Ukuran Botol</span>
              <span className="text-muted">Stok: {selectedVariant.stock} unit</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {product.variants.map((variant) => {
                const active = selectedVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`border px-3 py-2.5 font-mono text-xs transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? "bg-surface-elevated text-foreground"
                        : "border-border-subtle bg-surface text-muted hover:text-foreground"
                    }`}
                    style={active ? { borderColor: product.liquid_color } : undefined}
                  >
                    {variant.sizeMl} ml
                  </button>
                );
              })}
            </div>
          </div>

          {/* Jumlah & Tombol Aksi */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-border-subtle bg-surface">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="px-3 py-3 text-muted hover:text-foreground"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-10 text-center font-mono text-xs text-foreground">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(selectedVariant.stock, q + 1))}
                  aria-label="Tambah jumlah"
                  className="px-3 py-3 text-muted hover:text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={selectedVariant.stock <= 0}
                className="flex flex-1 items-center justify-center gap-2 border px-5 py-3 font-mono text-xs text-white transition-opacity duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor: product.liquid_color,
                  borderColor: product.liquid_color,
                }}
              >
                {addedNotice ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Ditambahkan ke Keranjang</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah ke Keranjang</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                aria-label={isWishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                className="border border-border-subtle bg-surface p-3 text-foreground transition-colors hover:border-accent"
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? "fill-accent text-accent" : "text-muted"}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Karakteristik Performa Aroma */}
          <div className="grid grid-cols-3 gap-3 border-t border-border-subtle pt-5 font-mono text-xs">
            <div>
              <span className="block text-[11px] text-muted">Daya Tahan</span>
              <span className="mt-1 block text-foreground">{product.longevity}</span>
            </div>
            <div>
              <span className="block text-[11px] text-muted">Sillage</span>
              <span className="mt-1 block text-foreground">{product.sillage}</span>
            </div>
            <div>
              <span className="block text-[11px] text-muted">Cocok Untuk</span>
              <span className="mt-1 block text-foreground">{product.occasions[0]}</span>
            </div>
          </div>

          <ScentPyramid notes={product.notes} accentColor={product.liquid_color} />
        </div>
      </div>

      <ProductReviews productId={product.id} accentColor={product.liquid_color} />

      {/* Produk Terkait */}
      {relatedProducts.length > 0 && (
        <section aria-labelledby="heading-related" className="border-t border-border-subtle pt-12">
          <h2
            id="heading-related"
            className="font-serif text-3xl tracking-[-0.02em] text-foreground"
          >
            Parfum Terkait
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
