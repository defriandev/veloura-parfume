"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { SEED_PRODUCTS } from "@/lib/data/products";
import { useWishlistStore } from "@/lib/store/wishlist";
import { ProductCard } from "@/components/catalog/ProductCard";

const emptySub = () => () => {};

export default function WishlistPage() {
  const isClient = useSyncExternalStore(
    emptySub,
    () => true,
    () => false
  );
  const slugs = useWishlistStore((s) => s.slugs);
  const savedProducts = isClient ? SEED_PRODUCTS.filter((p) => slugs.includes(p.slug)) : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-5">
        <span className="font-mono text-xs text-accent">Favorit Anda</span>
        <h1 className="mt-1 font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
          Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-border-subtle bg-surface py-16 text-center">
          <Heart className="h-7 w-7 text-muted" aria-hidden="true" />
          <p className="font-serif text-2xl italic text-foreground">
            Belum ada parfum yang disimpan
          </p>
          <Link
            href="/produk"
            className="bg-foreground px-6 py-3 font-mono text-xs text-background hover:bg-accent"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
