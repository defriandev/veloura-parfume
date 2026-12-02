"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { LineReveal } from "@/components/ui/LineReveal";

const ProductViewer3D = dynamic(
  () => import("./ProductViewer3D").then((mod) => mod.ProductViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[4/5] w-full items-center justify-center border border-border-subtle bg-surface sm:aspect-square">
        <span className="font-mono text-xs text-muted">Memuat penampil 3D...</span>
      </div>
    ),
  }
);

const BOTTLE_SIZES = [
  { label: "30 ml", scale: 0.9 },
  { label: "50 ml", scale: 1.0 },
  { label: "100 ml", scale: 1.1 },
] as const;

export function Demo3DClient() {
  const [selectedSize, setSelectedSize] = useState<(typeof BOTTLE_SIZES)[number]>(BOTTLE_SIZES[1]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex items-center justify-between border-b border-border-subtle pb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Beranda
        </Link>
        <span className="font-mono text-xs text-muted">{BRAND.name} / 01</span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <ProductViewer3D
            modelUrl="/models/veloura-hero.glb"
            posterUrl="/images/products/veloura-hero.png"
            alt="Botol Parfum Utama VELOURA Extrait de Parfum"
            liquidColor="#D8A474"
            scaleMultiplier={selectedSize.scale}
          />
        </div>

        <div className="flex flex-col gap-8 lg:col-span-5 lg:pl-4">
          <div className="space-y-4">
            <span className="block font-mono text-xs text-accent">Extrait de Parfum</span>
            <h1 className="font-serif text-4xl leading-[1.02] tracking-[-0.02em] text-foreground sm:text-5xl">
              <LineReveal delayMs={60}>Ambre Nocturne</LineReveal>
              <LineReveal delayMs={180}>dalam Kaca Studio</LineReveal>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              <LineReveal delayMs={300}>
                Geser untuk memutar botol secara bebas dengan inersia alami, atau gulir untuk
                melihat detail kaca dan cairan dari dekat.
              </LineReveal>
            </p>
          </div>

          <div className="border-t border-border-subtle pt-6">
            <span className="block font-mono text-xs text-muted">Pilih Ukuran Botol</span>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {BOTTLE_SIZES.map((size) => {
                const active = selectedSize.label === size.label;
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`border px-3 py-2.5 font-mono text-xs transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      active
                        ? "border-accent bg-accent/10 text-foreground"
                        : "border-border-subtle bg-surface text-muted hover:border-foreground/40 hover:text-foreground"
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border-subtle pt-6 font-mono text-[11px] leading-relaxed text-muted">
            Model GLB dimuat melalui <span className="text-foreground">useGLTF + Draco</span> dari{" "}
            <span className="text-foreground">/public/models/veloura-sample.glb</span>. Ganti file
            tersebut dengan ekspor Blender Anda untuk menampilkan siluet botol final.
          </div>
        </div>
      </div>
    </div>
  );
}
