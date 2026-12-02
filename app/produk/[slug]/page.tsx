import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { getProductBySlug, getRelatedProducts } from "@/lib/medusa";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Produk Tidak Ditemukan" };
  }

  return {
    title: product.name,
    description: `${product.subtitle}. ${product.description}`,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.description,
      images: [{ url: product.poster_url, alt: product.name }],
    },
  };
}

async function ProductDetailContent({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(slug, 3);
  const lowestPrice = Math.min(...product.variants.map((v) => v.priceIdr));
  const highestPrice = Math.max(...product.variants.map((v) => v.priceIdr));
  const inStock = product.variants.some((v) => v.stock > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.poster_url,
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IDR",
      lowPrice: lowestPrice,
      highPrice: highestPrice,
      offerCount: product.variants.length,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <main className="flex-1">
      <Suspense
        fallback={
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="aspect-[4/5] w-full animate-pulse border border-border-subtle bg-surface sm:aspect-square lg:col-span-7" />
            <div className="space-y-4 lg:col-span-5">
              <div className="h-4 w-32 animate-pulse bg-surface-elevated" />
              <div className="h-12 w-3/4 animate-pulse bg-surface-elevated" />
              <div className="h-24 w-full animate-pulse bg-surface-elevated" />
            </div>
          </div>
        }
      >
        <ProductDetailContent slug={slug} />
      </Suspense>
    </main>
  );
}
