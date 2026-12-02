import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/medusa";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const products = await getProducts();

  const productUrls: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/produk/${product.slug}`,
    lastModified: new Date(product.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: siteUrl,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/produk`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/kuis-aroma`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/demo-3d`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/tentang`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/kontak`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/kebijakan-privasi`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/syarat-ketentuan`,
      lastModified: new Date("2026-12-01T00:00:00Z"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...productUrls,
  ];
}
