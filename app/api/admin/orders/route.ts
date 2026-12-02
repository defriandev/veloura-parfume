import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb, type OrderStatus } from "@/lib/server/db";

const VALID_STATUSES: OrderStatus[] = ["pending", "diproses", "dikirim", "selesai", "dibatalkan"];

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    status?: OrderStatus;
    resi?: string;
  } | null;

  if (!body?.id) {
    return NextResponse.json({ error: "ID pesanan wajib diisi" }, { status: 400 });
  }

  const db = readDb();
  const order = db.orders.find((o) => o.id === body.id);
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  if (body.status && VALID_STATUSES.includes(body.status)) {
    order.status = body.status;
  }
  if (typeof body.resi === "string") {
    order.resi = body.resi.trim();
  }
  order.updatedAt = new Date().toISOString();
  writeDb(db);

  return NextResponse.json({ order });
}
