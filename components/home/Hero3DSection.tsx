"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { LineReveal } from "@/components/ui/LineReveal";

const ProductViewer3D = dynamic(
  () => import("@/components/three/ProductViewer3D").then((mod) => mod.ProductViewer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[4/5] w-full items-center justify-center sm:aspect-square">
        <span className="font-mono text-xs text-muted">Menyiapkan botol 3D...</span>
      </div>
    ),
  }
);

export function Hero3DSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewerWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!viewerWrapperRef.current || !sectionRef.current) return;
      gsap.to(viewerWrapperRef.current, {
        y: 32,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero-diagonal-bg relative overflow-hidden border-b border-border-subtle"
    >
      {/* Aksen diagonal coral halus di sudut kanan bawah seperti referensi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-28 w-40 bg-accent/90"
        style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
        {/* Kiri: Botol 3D melayang bersih di atas latar putih/blush */}
        <div ref={viewerWrapperRef} className="order-2 lg:order-1 lg:col-span-6">
          <ProductViewer3D
            modelUrl="/models/veloura-hero.glb"
            posterUrl="/images/products/veloura-hero.png"
            alt="Botol Parfum Utama VELOURA"
            liquidColor="#D8A474"
            frameless
          />
        </div>

        {/* Kanan: Tipografi editorial sesuai layout referensi */}
        <div className="order-1 flex flex-col items-start lg:order-2 lg:col-span-6 lg:pl-8">
          <span className="font-sans text-xs font-medium text-muted">
            {BRAND.name.toLowerCase()} menghadirkan
          </span>

          <h1 className="mt-3 font-sans text-5xl leading-[0.95] font-extrabold tracking-[-0.03em] text-foreground uppercase sm:text-6xl lg:text-[4.25rem]">
            <LineReveal delayMs={60}>Aroma</LineReveal>
            <LineReveal delayMs={160}>Ruang 3D</LineReveal>
          </h1>

          <div className="my-5 h-[2px] w-10 bg-foreground/25" />

          <p className="font-serif text-2xl italic text-muted sm:text-3xl">
            <LineReveal delayMs={260}>eksplorasi tanpa batas —</LineReveal>
          </p>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Putar dan periksa detail kaca, warna cairan, serta komposisi setiap botol parfum secara
            langsung sebelum membeli.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/produk"
              className="inline-flex items-center gap-3 rounded-full bg-foreground px-6 py-3 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/produk/ambre-nocturne"
              className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-background/80 px-5 py-3 font-mono text-xs text-foreground transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:text-accent"
            >
              <span>Ambre Nocturne</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
