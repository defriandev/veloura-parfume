import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb } from "@/lib/server/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const db = readDb();
  const addresses = db.addresses.filter((a) => a.user_id === user.id);
  const orders = db.orders
    .filter((o) => o.user_id === user.id || o.email.toLowerCase() === user.email.toLowerCase())
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
      no_hp: user.no_hp,
    },
    addresses,
    orders,
  });
}
