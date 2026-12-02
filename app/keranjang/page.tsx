"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatIdr } from "@/lib/types/product";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  // Sinkronkan keranjang ke backend (/api/cart) setiap kali berubah
  useEffect(() => {
    void fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    }).catch(() => undefined);
  }, [items]);

  const subtotal = items.reduce((sum, item) => sum + item.priceIdr * item.qty, 0);
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-border-subtle pb-5">
        <span className="font-mono text-xs text-accent">Keranjang Belanja</span>
        <h1 className="mt-1 font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
          Tas Belanja ({totalCount})
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-border-subtle bg-surface py-16 text-center">
          <ShoppingBag className="h-8 w-8 text-muted" aria-hidden="true" />
          <p className="font-serif text-2xl italic text-foreground">Keranjang Anda masih kosong</p>
          <Link
            href="/produk"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-mono text-xs text-background transition-colors hover:bg-accent"
          >
            <span>Jelajahi Katalog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="divide-y divide-border-subtle border border-border-subtle bg-surface lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.posterUrl}
                    alt={item.name}
                    className="h-20 w-20 border border-border-subtle bg-background object-contain p-1.5"
                  />
                  <div>
                    <Link
                      href={`/produk/${item.slug}`}
                      className="font-sans text-base font-bold text-foreground hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-xs text-muted">Ukuran: {item.sizeMl} ml</p>
                    <p className="mt-1 font-mono text-xs text-foreground">
                      {formatIdr(item.priceIdr)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-border-subtle bg-background">
                    <button
                      type="button"
                      onClick={() => updateQty(item.variantId, item.qty - 1)}
                      aria-label="Kurangi jumlah"
                      className="px-2.5 py-2 text-muted hover:text-foreground"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.variantId, item.qty + 1)}
                      aria-label="Tambah jumlah"
                      className="px-2.5 py-2 text-muted hover:text-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label={`Hapus ${item.name}`}
                    className="text-muted hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="space-y-4 border border-border-subtle bg-surface p-6 lg:col-span-4">
            <h2 className="font-sans text-lg font-bold text-foreground">Ringkasan Harga</h2>
            <div className="flex justify-between border-t border-border-subtle pt-4 font-mono text-xs">
              <span className="text-muted">Subtotal ({totalCount} item)</span>
              <span className="font-semibold text-foreground">{formatIdr(subtotal)}</span>
            </div>
            <p className="font-mono text-[11px] text-muted">
              Ongkos kirim dihitung otomatis pada langkah checkout.
            </p>
            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 bg-foreground py-3 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
