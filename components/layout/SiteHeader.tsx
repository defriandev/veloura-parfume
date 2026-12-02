"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { DICTIONARY, useLocaleStore } from "@/lib/i18n";

const emptySubscribe = () => () => {};

export function SiteHeader() {
  const pathname = usePathname();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const items = useCartStore((state) => state.items);
  const wishlistSlugs = useWishlistStore((state) => state.slugs);
  const locale = useLocaleStore((state) => state.locale);
  const toggleLocale = useLocaleStore((state) => state.toggleLocale);

  const activeLocale = isClient ? locale : "id";
  const t = DICTIONARY[activeLocale];
  const totalQty = isClient ? items.reduce((sum, item) => sum + item.qty, 0) : 0;
  const wishlistCount = isClient ? wishlistSlugs.length : 0;

  const navLinks = [
    { href: "/", label: t.navHome },
    { href: "/produk", label: t.navCatalog },
    { href: "/kuis-aroma", label: t.navQuiz },
    { href: "/demo-3d", label: t.navDemo },
    { href: "/akun", label: t.navAccount },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-serif text-2xl italic tracking-[-0.02em] text-foreground transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
        >
          {BRAND.name.toLowerCase()}
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-4 sm:gap-5">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-mono text-[11px] uppercase tracking-wider transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active ? "font-medium text-accent" : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Ubah bahasa"
            className="hidden border border-border-subtle px-2 py-1 font-mono text-[10px] uppercase text-muted hover:border-accent hover:text-foreground sm:inline-block"
          >
            {activeLocale}
          </button>

          <Link
            href="/wishlist"
            aria-label={`Wishlist: ${wishlistCount} item`}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-muted transition-colors hover:text-accent"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{wishlistCount}</span>
          </Link>

          <Link
            href="/keranjang"
            aria-label={`Keranjang belanja: ${totalQty} item`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-elevated px-3 py-1.5 font-mono text-[11px] text-foreground transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:text-accent"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{totalQty}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
