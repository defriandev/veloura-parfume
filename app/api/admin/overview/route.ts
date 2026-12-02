import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb } from "@/lib/server/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Akses ditolak (Admin saja)" }, { status: 403 });
  }

  const db = readDb();
  const paidOrders = db.orders.filter((o) => o.payment_status === "paid");
  const totalRevenue = paidOrders.reduce((s, o) => s + o.total, 0);

  const customers = db.users
    .filter((u) => u.role === "customer")
    .map((u) => ({
      id: u.id,
      nama: u.nama,
      email: u.email,
      no_hp: u.no_hp,
      createdAt: u.createdAt,
    }));

  return NextResponse.json({
    summary: {
      totalRevenue,
      paidOrdersCount: paidOrders.length,
      totalOrdersCount: db.orders.length,
      totalProducts: db.products.length,
      totalCustomers: customers.length,
    },
    products: db.products,
    orders: [...db.orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    customers,
  });
}
