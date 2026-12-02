import Link from "next/link";
import { formatIdr, type PerfumeProduct } from "@/lib/types/product";

interface ProductCardProps {
  product: PerfumeProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const lowestPrice = Math.min(...product.variants.map((v) => v.priceIdr));

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col border border-border-subtle bg-background shadow-[0_8px_30px_rgba(47,52,71,0.04)] transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.poster_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
        />
        <span
          className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: product.liquid_color }}
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 border-t border-border-subtle p-4">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted">
            <span className="capitalize">{product.category}</span>
            <span className="capitalize">{product.scentFamily}</span>
          </div>
          <h3 className="mt-1.5 font-sans text-xl font-bold leading-tight tracking-[-0.02em] text-foreground">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-1 font-serif text-base italic text-muted">
            {product.subtitle}
          </p>
        </div>

        <div className="flex items-baseline justify-between border-t border-border-subtle pt-3 font-mono text-xs">
          <span className="text-muted">Mulai</span>
          <span className="text-foreground">{formatIdr(lowestPrice)}</span>
        </div>
      </div>
    </Link>
  );
}
