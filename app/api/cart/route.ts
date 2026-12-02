import { NextResponse } from "next/server";
import { getOrCreateCartSessionId, getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb } from "@/lib/server/db";

export async function GET() {
  const user = await getSessionUser();
  const sid = user ? `user_${user.id}` : await getOrCreateCartSessionId();
  const db = readDb();
  const cart = db.carts[sid];
  return NextResponse.json({ items: cart?.items || [] });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  const sid = user ? `user_${user.id}` : await getOrCreateCartSessionId();
  const body = (await request.json().catch(() => null)) as {
    items?: Array<{
      productId: string;
      slug: string;
      name: string;
      variantId: string;
      sizeMl: number;
      priceIdr: number;
      posterUrl: string;
      qty: number;
    }>;
  } | null;

  if (!body || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "Format keranjang tidak valid" }, { status: 400 });
  }

  const db = readDb();
  db.carts[sid] = {
    sessionId: sid,
    items: body.items.slice(0, 50),
    updatedAt: new Date().toISOString(),
  };
  writeDb(db);

  return NextResponse.json({ ok: true });
}
