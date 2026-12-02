import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-serif text-xl italic tracking-[-0.02em] text-foreground">
            {BRAND.name.toLowerCase()}
          </p>
          <p className="font-mono text-[11px] text-muted">
            Parfum Indonesia • Pengalaman Visual 3D
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-muted">
          <Link
            href="/produk"
            className="transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            Katalog
          </Link>
          <Link
            href="/tentang"
            className="transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            Tentang
          </Link>
          <Link
            href="/kontak"
            className="transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            Kontak
          </Link>
          <Link
            href="/kebijakan-privasi"
            className="transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            Privasi
          </Link>
          <Link
            href="/syarat-ketentuan"
            className="transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
          >
            Ketentuan
          </Link>
          <span>© 2026 {BRAND.name}</span>
        </div>
      </div>
    </footer>
  );
}
