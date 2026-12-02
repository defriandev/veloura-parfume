"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { PerfumeProduct, ProductCategory, ScentFamily } from "@/lib/types/product";
import { ProductCard } from "./ProductCard";
import { LineReveal } from "@/components/ui/LineReveal";

interface CatalogClientProps {
  products: PerfumeProduct[];
  initialSort?: string;
}

type PriceRange = "semua" | "under-700" | "700-1000" | "over-1000";
type SizeFilter = "semua" | "30" | "50" | "100";
type SortOption = "terbaru" | "terlaris" | "harga-asc" | "harga-desc";

export function CatalogClient({ products, initialSort = "terbaru" }: CatalogClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"semua" | ProductCategory>("semua");
  const [scentFamily, setScentFamily] = useState<"semua" | ScentFamily>("semua");
  const [priceRange, setPriceRange] = useState<PriceRange>("semua");
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>("semua");
  const [sortBy, setSortBy] = useState<SortOption>(
    initialSort === "terlaris" ? "terlaris" : "terbaru"
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = products.filter((product) => {
      if (category !== "semua" && product.category !== category) return false;
      if (scentFamily !== "semua" && product.scentFamily !== scentFamily) {
        return false;
      }

      if (sizeFilter !== "semua") {
        const targetMl = Number(sizeFilter);
        if (!product.variants.some((v) => v.sizeMl === targetMl && v.stock > 0)) {
          return false;
        }
      }

      if (priceRange !== "semua") {
        const minPrice = Math.min(...product.variants.map((v) => v.priceIdr));
        if (priceRange === "under-700" && minPrice >= 700000) return false;
        if (priceRange === "700-1000" && (minPrice < 700000 || minPrice > 1000000)) {
          return false;
        }
        if (priceRange === "over-1000" && minPrice <= 1000000) return false;
      }

      if (q) {
        const notesText = [...product.notes.top, ...product.notes.middle, ...product.notes.base]
          .join(" ")
          .toLowerCase();
        const haystack =
          `${product.name} ${product.subtitle} ${product.description} ${notesText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      const minA = Math.min(...a.variants.map((v) => v.priceIdr));
      const minB = Math.min(...b.variants.map((v) => v.priceIdr));

      if (sortBy === "harga-asc") return minA - minB;
      if (sortBy === "harga-desc") return minB - minA;
      if (sortBy === "terlaris") {
        return Number(b.isBestSeller) - Number(a.isBestSeller);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, query, category, scentFamily, priceRange, sizeFilter, sortBy]);

  const resetFilters = () => {
    setQuery("");
    setCategory("semua");
    setScentFamily("semua");
    setPriceRange("semua");
    setSizeFilter("semua");
    setSortBy("terbaru");
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs text-accent">Koleksi Lengkap</span>
          <h1 className="mt-1 font-sans text-4xl font-bold tracking-[-0.02em] text-foreground sm:text-5xl">
            <LineReveal>Katalog Parfum</LineReveal>
          </h1>
        </div>
        <p className="font-mono text-xs text-muted">
          Menampilkan {filteredProducts.length} dari {products.length} parfum
        </p>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="grid grid-cols-1 gap-3 border border-border-subtle bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau aroma (mis. cendana, mawar)..."
            aria-label="Cari parfum"
            className="w-full border border-border-subtle bg-background py-2 pr-3 pl-9 font-sans text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter kategori"
          value={category}
          onChange={(e) => setCategory(e.target.value as "semua" | ProductCategory)}
          className="border border-border-subtle bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
        >
          <option value="semua">Kategori: Semua</option>
          <option value="pria">Pria</option>
          <option value="wanita">Wanita</option>
          <option value="unisex">Unisex</option>
        </select>

        <select
          aria-label="Filter keluarga aroma"
          value={scentFamily}
          onChange={(e) => setScentFamily(e.target.value as "semua" | ScentFamily)}
          className="border border-border-subtle bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
        >
          <option value="semua">Aroma: Semua</option>
          <option value="amber">Amber</option>
          <option value="woody">Woody</option>
          <option value="floral">Floral</option>
          <option value="citrus">Citrus</option>
          <option value="spicy">Spicy</option>
        </select>

        <select
          aria-label="Filter rentang harga"
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value as PriceRange)}
          className="border border-border-subtle bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
        >
          <option value="semua">Harga: Semua</option>
          <option value="under-700">&lt; Rp 700.000</option>
          <option value="700-1000">Rp 700 rb – 1 jt</option>
          <option value="over-1000">&gt; Rp 1.000.000</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Filter ukuran"
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value as SizeFilter)}
            className="border border-border-subtle bg-background px-2.5 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
          >
            <option value="semua">Ukuran</option>
            <option value="30">30 ml</option>
            <option value="50">50 ml</option>
            <option value="100">100 ml</option>
          </select>

          <select
            aria-label="Urutkan produk"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="border border-border-subtle bg-background px-2.5 py-2 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
          >
            <option value="terbaru">Terbaru</option>
            <option value="terlaris">Terlaris</option>
            <option value="harga-asc">Termurah</option>
            <option value="harga-desc">Termahal</option>
          </select>
        </div>
      </div>

      {/* Grid Produk 2D Ringan */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-border-subtle bg-surface py-16 text-center">
          <p className="font-serif text-2xl text-foreground">Tidak ada parfum yang sesuai filter</p>
          <button
            type="button"
            onClick={resetFilters}
            className="border border-accent px-5 py-2 font-mono text-xs text-accent transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent hover:text-background"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
