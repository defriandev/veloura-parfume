/**
 * Skrip seed 6 produk parfum contoh ke Medusa.js v2 Admin API.
 * Jalankan setelah Medusa backend aktif:
 *   MEDUSA_ADMIN_TOKEN=<jwt> NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000 node scripts/seed-medusa.mjs
 */

const BASE_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000";
const ADMIN_TOKEN = process.env.MEDUSA_ADMIN_TOKEN || "";

const SEED_PAYLOADS = [
  {
    title: "Ambre Nocturne",
    handle: "ambre-nocturne",
    subtitle: "Extrait de Parfum — Hangat, Resin, Intim",
    description:
      "Komposisi amber panggang yang berpadu dengan labdanum, cendana Jawa, dan sentuhan vanila gelap.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/veloura-sample-poster.svg",
      liquid_color: "#C87D32",
      category: "unisex",
      scent_family: "amber",
      longevity: "10–12 jam",
      sillage: "Sedang hingga Kuat",
      is_featured: true,
      is_best_seller: true,
    },
  },
  {
    title: "Santal Surya",
    handle: "santal-surya",
    subtitle: "Eau de Parfum — Kayu Kering, Rempah Lembut",
    description:
      "Perpaduan cendana Timor dan cedarwood kering dengan aksen pala serta iris yang halus.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/products/santal-surya.svg",
      liquid_color: "#A86428",
      category: "pria",
      scent_family: "woody",
      longevity: "8–10 jam",
      sillage: "Sedang",
      is_featured: false,
      is_best_seller: true,
    },
  },
  {
    title: "Rose de Java",
    handle: "rose-de-java",
    subtitle: "Extrait de Parfum — Floral Gelap, Beludru",
    description:
      "Mawar Damaskus yang dipetik saat fajar, dipadukan dengan leci segar dan patchouli Jawa.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/products/rose-de-java.svg",
      liquid_color: "#B84A5E",
      category: "wanita",
      scent_family: "floral",
      longevity: "9–11 jam",
      sillage: "Sedang hingga Kuat",
      is_featured: true,
      is_best_seller: true,
    },
  },
  {
    title: "Néroli Selatan",
    handle: "neroli-selatan",
    subtitle: "Eau de Parfum — Sitrus Cerah, Mineral Laut",
    description:
      "Kesegaran bunga jeruk neroli dan petitgrain yang berpadu dengan angin laut selatan.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/products/neroli-selatan.svg",
      liquid_color: "#C4A43D",
      category: "unisex",
      scent_family: "citrus",
      longevity: "7–9 jam",
      sillage: "Ringan hingga Sedang",
      is_featured: true,
      is_best_seller: false,
    },
  },
  {
    title: "Vétiver Hitam",
    handle: "vetiver-hitam",
    subtitle: "Extrait de Parfum — Akar Tanah, Asap Halus",
    description:
      "Akar vetiver Garut yang kaya karakter tanah basah setelah hujan, dipertegas oleh oakmoss.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/products/vetiver-hitam.svg",
      liquid_color: "#5B7A58",
      category: "pria",
      scent_family: "woody",
      longevity: "10–12 jam",
      sillage: "Kuat",
      is_featured: false,
      is_best_seller: false,
    },
  },
  {
    title: "Safran Senja",
    handle: "safran-senja",
    subtitle: "Extrait de Parfum — Rempah Hangat, Madu Gelap",
    description:
      "Benang safron merah berpadu dengan bunga osmanthus, kayu manis, dan resin benzoin.",
    status: "published",
    metadata: {
      model_3d_url: "/models/veloura-sample.glb",
      poster_url: "/images/products/safran-senja.svg",
      liquid_color: "#B54B35",
      category: "wanita",
      scent_family: "spicy",
      longevity: "9–12 jam",
      sillage: "Sedang hingga Kuat",
      is_featured: false,
      is_best_seller: false,
    },
  },
];

async function main() {
  if (!ADMIN_TOKEN) {
    console.error("Set MEDUSA_ADMIN_TOKEN terlebih dahulu untuk menjalankan seed.");
    process.exit(1);
  }

  for (const product of SEED_PAYLOADS) {
    const res = await fetch(`${BASE_URL}/admin/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ADMIN_TOKEN}`,
      },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error(`Gagal seed ${product.handle}: ${res.status} ${text}`);
    } else {
      console.log(`Berhasil seed produk: ${product.title}`);
    }
  }
}

main();
