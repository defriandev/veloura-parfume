import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb, type OrderItemRecord, type OrderRecord } from "@/lib/server/db";
import { dispatchOrderNotification } from "@/lib/server/notifications";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { checkoutSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`checkout:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan checkout. Tunggu sebentar." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data checkout tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  const user = await getSessionUser();

  // Validasi stok & hitung ulang harga di server (jangan pernah percaya harga dari klien)
  const orderItems: OrderItemRecord[] = [];
  let subtotal = 0;
  let totalQty = 0;

  for (const reqItem of parsed.data.items) {
    const product = db.products.find((p) => p.id === reqItem.productId);
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }
    const variant = product.variants.find((v) => v.id === reqItem.variantId);
    if (!variant) {
      return NextResponse.json(
        { error: `Varian untuk ${product.name} tidak ditemukan` },
        { status: 404 }
      );
    }
    if (variant.stock < reqItem.qty) {
      return NextResponse.json(
        {
          error: `Stok ${product.name} (${variant.sizeMl} ml) tidak mencukupi (tersisa ${variant.stock}).`,
        },
        { status: 409 }
      );
    }

    variant.stock -= reqItem.qty;
    subtotal += variant.priceIdr * reqItem.qty;
    totalQty += reqItem.qty;
    orderItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: variant.id,
      sizeMl: variant.sizeMl,
      qty: reqItem.qty,
      harga_satuan: variant.priceIdr,
    });
  }

  // Hitung ongkir server-side
  const pLower = parsed.data.provinsi.toLowerCase();
  const weightMultiplier = Math.max(1, Math.ceil(totalQty / 2));
  const isJabodetabek =
    pLower.includes("jakarta") || pLower.includes("banten") || pLower.includes("jawa barat");
  const isJava = isJabodetabek || pLower.includes("jawa") || pLower.includes("yogyakarta");
  const baseOngkir = isJabodetabek ? 12000 : isJava ? 20000 : 34000;
  const layananExtra = parsed.data.layanan.toUpperCase() === "YES" ? 18000 : 0;
  const ongkir = (baseOngkir + layananExtra) * weightMultiplier;

  // Hitung diskon voucher di server jika ada
  let discount = 0;
  let appliedVoucherCode = "";
  if (parsed.data.voucherCode) {
    const code = parsed.data.voucherCode.trim().toUpperCase();
    const voucher = (db.vouchers || []).find((v) => v.code.toUpperCase() === code && v.active);
    if (voucher && subtotal >= voucher.minSubtotalIdr) {
      const rawDisc =
        voucher.type === "percent" ? Math.round((subtotal * voucher.value) / 100) : voucher.value;
      discount = Math.min(rawDisc, voucher.maxDiscountIdr);
      appliedVoucherCode = voucher.code;
    }
  }

  const total = Math.max(0, subtotal + ongkir - discount);

  const orderId = `ord_${crypto.randomUUID().slice(0, 10)}`;
  const orderNumber = `VLR-${Date.now().toString().slice(-6)}`;

  let snapToken: string | null = null;
  let snapRedirectUrl: string | null = null;

  const midtransKey = process.env.MIDTRANS_SERVER_KEY;
  if (midtransKey) {
    try {
      const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
      const snapEndpoint = isProd
        ? "https://app.midtrans.com/snap/v1/transactions"
        : "https://app.sandbox.midtrans.com/snap/v1/transactions";

      const authHeader = Buffer.from(`${midtransKey}:`).toString("base64");
      const snapRes = await fetch(snapEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: orderNumber,
            gross_amount: total,
          },
          customer_details: {
            first_name: parsed.data.penerima,
            email: parsed.data.email,
            phone: parsed.data.no_hp,
          },
          enabled_payments: [
            "other_qris",
            "bca_va",
            "bni_va",
            "bri_va",
            "mandiri_clickpay",
            "gopay",
            "shopeepay",
            "credit_card",
          ],
        }),
      });

      if (snapRes.ok) {
        const snapJson = (await snapRes.json()) as {
          token?: string;
          redirect_url?: string;
        };
        snapToken = snapJson.token || null;
        snapRedirectUrl = snapJson.redirect_url || null;
      }
    } catch {
      // Lanjut ke mode simulasi sandbox lokal jika koneksi Midtrans gagal
    }
  }

  const now = new Date().toISOString();
  const newOrder: OrderRecord = {
    id: orderId,
    order_number: orderNumber,
    user_id: user?.id || null,
    email: parsed.data.email,
    penerima: parsed.data.penerima,
    no_hp: parsed.data.no_hp,
    alamat: parsed.data.alamat,
    kecamatan: parsed.data.kecamatan,
    kota: parsed.data.kota,
    provinsi: parsed.data.provinsi,
    kode_pos: parsed.data.kode_pos,
    kurir: parsed.data.kurir,
    layanan: parsed.data.layanan,
    ongkir,
    subtotal,
    discount,
    voucher_code: appliedVoucherCode || undefined,
    total,
    status: "pending",
    resi: "",
    payment_status: "unpaid",
    snap_token: snapToken || `sandbox_${orderNumber}`,
    snap_redirect_url: snapRedirectUrl,
    items: orderItems,
    processed_webhook_ids: [],
    createdAt: now,
    updatedAt: now,
  };

  db.orders.push(newOrder);
  writeDb(db);

  void dispatchOrderNotification({
    orderNumber: newOrder.order_number,
    email: newOrder.email,
    phone: newOrder.no_hp,
    status: "Menunggu Pembayaran",
    total: newOrder.total,
  });

  return NextResponse.json(
    {
      order: {
        id: newOrder.id,
        order_number: newOrder.order_number,
        total: newOrder.total,
        snap_token: newOrder.snap_token,
        snap_redirect_url: newOrder.snap_redirect_url,
      },
    },
    { status: 201 }
  );
}
