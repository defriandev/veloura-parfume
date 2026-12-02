import { Suspense } from "react";
import { getProducts } from "@/lib/medusa";
import { Hero3DSection } from "@/components/home/Hero3DSection";
import { FeaturedSections } from "@/components/home/FeaturedSections";
import { BrandStory } from "@/components/home/BrandStory";

async function HomeCollections() {
  const products = await getProducts();
  const featured = products.filter((p) => p.isFeatured).slice(0, 3);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);

  return <FeaturedSections featured={featured} bestSellers={bestSellers} />;
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero3DSection />

      <Suspense
        fallback={
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] animate-pulse border border-border-subtle bg-surface"
              />
            ))}
          </div>
        }
      >
        <HomeCollections />
      </Suspense>

      <BrandStory />
    </main>
  );
}
