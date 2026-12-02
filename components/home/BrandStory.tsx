import { BRAND } from "@/lib/brand";

export function BrandStory() {
  return (
    <section
      aria-labelledby="heading-story"
      className="border-t border-border-subtle bg-surface-elevated/60"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="lg:col-span-5">
          <span className="font-mono text-xs text-accent">03 / Cerita Brand</span>
          <h2
            id="heading-story"
            className="mt-2 font-sans text-3xl leading-[1.1] font-bold tracking-[-0.02em] text-foreground sm:text-4xl"
          >
            Diracik untuk Iklim Tropis dan Cahaya Studio
          </h2>
          <p className="mt-3 font-serif text-xl italic text-muted">kualitas visual yang jujur —</p>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-muted lg:col-span-7">
          <p>
            {BRAND.name} lahir dari keyakinan bahwa membeli parfum secara daring seharusnya terasa
            sama meyakinkannya dengan memegang botolnya di butik. Setiap flakon kaca tebal kami
            dirancang untuk membiaskan cahaya alami dan warna cairan di dalamnya.
          </p>
          <p>
            Menggunakan konsentrat Extrait dan Eau de Parfum dengan bahan baku pilihan seperti
            cendana Timor, vetiver Garut, dan patchouli Jawa, setiap formula diuji agar bertahan
            seimbang di kelembapan udara Indonesia.
          </p>
        </div>
      </div>
    </section>
  );
}
