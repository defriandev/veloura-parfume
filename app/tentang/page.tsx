import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: `Kisah dan filosofi rumah parfum ${BRAND.name}.`,
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-14 sm:px-6">
      <span className="font-mono text-xs text-accent">Tentang Kami</span>
      <h1 className="font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
        {BRAND.name} — Parfum dengan Transparansi Visual 3D
      </h1>
      <p className="text-sm leading-relaxed text-muted">
        {BRAND.name} menggabungkan seni peracikan wewangian Nusantara dan teknologi web 3D
        interaktif agar setiap pelanggan dapat memeriksa detail flakon kaca, warna cairan, dan
        karakter aroma secara menyeluruh sebelum membeli.
      </p>
      <p className="text-sm leading-relaxed text-muted">
        Seluruh formula kami dibuat dalam batch kecil dengan konsentrat Extrait dan Eau de Parfum
        agar tahan lama di iklim tropis Indonesia.
      </p>
    </main>
  );
}
