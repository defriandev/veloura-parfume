import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/lib/medusa";
import { CatalogClient } from "@/components/catalog/CatalogClient";

export const metadata: Metadata = {
  title: "Katalog Parfum",
  description:
    "Jelajahi koleksi parfum VELOURA berdasarkan kategori, keluarga aroma, ukuran, dan harga.",
};

async function CatalogContent({ searchParams }: { searchParams: Promise<{ urut?: string }> }) {
  const [products, resolvedParams] = await Promise.all([getProducts(), searchParams]);

  return <CatalogClient products={products} initialSort={resolvedParams.urut} />;
}

export default function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ urut?: string }>;
}) {
  return (
    <main className="flex-1">
      <Suspense
        fallback={
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] animate-pulse border border-border-subtle bg-surface"
              />
            ))}
          </div>
        }
      >
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
