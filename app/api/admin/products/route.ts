import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb } from "@/lib/server/db";
import { adminProductSchema } from "@/lib/validations/schemas";
import type { PerfumeProduct } from "@/lib/types/product";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = adminProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = readDb();
  const existingIdx = db.products.findIndex((p) => p.slug === d.slug);
  const prefix = d.slug.slice(0, 3).toUpperCase();

  const productData: PerfumeProduct = {
    id: existingIdx >= 0 ? db.products[existingIdx].id : `prod_${crypto.randomUUID().slice(0, 8)}`,
    name: d.name,
    slug: d.slug,
    subtitle: d.subtitle,
    description: d.description,
    category: d.category,
    scentFamily: d.scentFamily,
    notes: {
      top: d.topNotes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      middle: d.middleNotes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      base: d.baseNotes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    },
    longevity: d.longevity,
    sillage: d.sillage,
    occasions: ["Sepanjang Hari", "Acara Spesial"],
    model_3d_url: d.model_3d_url,
    poster_url: d.poster_url,
    gallery_urls: [d.poster_url],
    liquid_color: d.liquid_color,
    isFeatured: true,
    isBestSeller: false,
    createdAt: existingIdx >= 0 ? db.products[existingIdx].createdAt : new Date().toISOString(),
    variants: [
      {
        id: `var_${d.slug}_30`,
        sizeMl: 30,
        priceIdr: d.price30,
        stock: d.stock30,
        sku: `VLR-${prefix}-030`,
        scaleMultiplier: 0.9,
      },
      {
        id: `var_${d.slug}_50`,
        sizeMl: 50,
        priceIdr: d.price50,
        stock: d.stock50,
        sku: `VLR-${prefix}-050`,
        scaleMultiplier: 1.0,
      },
      {
        id: `var_${d.slug}_100`,
        sizeMl: 100,
        priceIdr: d.price100,
        stock: d.stock100,
        sku: `VLR-${prefix}-100`,
        scaleMultiplier: 1.1,
      },
    ],
  };

  if (existingIdx >= 0) {
    db.products[existingIdx] = productData;
  } else {
    db.products.unshift(productData);
  }

  writeDb(db);
  return NextResponse.json({ product: productData }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID produk wajib diisi" }, { status: 400 });
  }

  const db = readDb();
  db.products = db.products.filter((p) => p.id !== id);
  writeDb(db);

  return NextResponse.json({ ok: true });
}
