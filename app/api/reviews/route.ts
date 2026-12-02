import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb, type ReviewRecord } from "@/lib/server/db";
import { reviewSchema } from "@/lib/validations/schemas";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const db = readDb();
  const reviews = (db.reviews || []).filter((r) => (productId ? r.product_id === productId : true));
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Ulasan tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  if (!db.reviews) db.reviews = [];

  const newReview: ReviewRecord = {
    id: `rev_${crypto.randomUUID().slice(0, 8)}`,
    product_id: parsed.data.product_id,
    user_id: user?.id || "guest",
    author_name: user?.nama || "Pembeli Tamu",
    rating: parsed.data.rating,
    komentar: parsed.data.komentar,
    createdAt: new Date().toISOString(),
  };

  db.reviews.unshift(newReview);
  writeDb(db);

  return NextResponse.json({ review: newReview }, { status: 201 });
}
