import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    code?: string;
    subtotal?: number;
  } | null;

  const code = (body?.code || "").trim().toUpperCase();
  const subtotal = Number(body?.subtotal || 0);

  if (!code) {
    return NextResponse.json({ error: "Masukkan kode voucher" }, { status: 400 });
  }

  const db = readDb();
  const voucher = (db.vouchers || []).find((v) => v.code.toUpperCase() === code && v.active);

  if (!voucher) {
    return NextResponse.json(
      { error: "Kode voucher tidak ditemukan atau sudah tidak berlaku" },
      { status: 404 }
    );
  }

  if (subtotal < voucher.minSubtotalIdr) {
    return NextResponse.json(
      {
        error: `Minimal belanja untuk voucher ${voucher.code} adalah Rp ${voucher.minSubtotalIdr.toLocaleString("id-ID")}`,
      },
      { status: 400 }
    );
  }

  const rawDiscount =
    voucher.type === "percent" ? Math.round((subtotal * voucher.value) / 100) : voucher.value;
  const discount = Math.min(rawDiscount, voucher.maxDiscountIdr);

  return NextResponse.json({
    code: voucher.code,
    discount,
  });
}
