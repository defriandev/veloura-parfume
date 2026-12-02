import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PerfumeProduct } from "@/lib/types/product";
import { ProductCard } from "@/components/catalog/ProductCard";

interface FeaturedSectionsProps {
  featured: PerfumeProduct[];
  bestSellers: PerfumeProduct[];
}

export function FeaturedSections({ featured, bestSellers }: FeaturedSectionsProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-16 sm:px-6 lg:px-8">
      {/* Koleksi Unggulan */}
      <section aria-labelledby="heading-featured">
        <div className="flex items-end justify-between border-b border-border-subtle pb-4">
          <div>
            <span className="font-mono text-xs text-accent">01 / Pilihan Kurasi</span>
            <h2
              id="heading-featured"
              className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl"
            >
              Koleksi Unggulan
            </h2>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            <span>Semua</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Produk Terlaris */}
      <section aria-labelledby="heading-bestseller">
        <div className="flex items-end justify-between border-b border-border-subtle pb-4">
          <div>
            <span className="font-mono text-xs text-accent">02 / Paling Diminati</span>
            <h2
              id="heading-bestseller"
              className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground sm:text-4xl"
            >
              Produk Terlaris
            </h2>
          </div>
          <Link
            href="/produk?urut=terlaris"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            <span>Lihat Terlaris</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
