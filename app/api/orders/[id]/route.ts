import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/server/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDb();
  const order = db.orders.find((o) => o.id === id || o.order_number === id);

  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

/**
 * Endpoint simulasi pembayaran sandbox untuk pengujian QA lokal
 * ketika kunci Midtrans live belum dipasang.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as {
    action?: "pay" | "fail" | "expire";
  } | null;

  const db = readDb();
  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  if (body?.action === "pay") {
    order.payment_status = "paid";
    if (order.status === "pending") order.status = "diproses";
  } else if (body?.action === "fail") {
    order.payment_status = "failed";
    order.status = "dibatalkan";
  } else if (body?.action === "expire") {
    order.payment_status = "expired";
    order.status = "dibatalkan";
  }

  order.updatedAt = new Date().toISOString();
  writeDb(db);

  return NextResponse.json({ order });
}
