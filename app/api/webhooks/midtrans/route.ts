import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/server/db";
import { dispatchOrderNotification } from "@/lib/server/notifications";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";

interface MidtransWebhookPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  transaction_id?: string;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`webhook:midtrans:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const payload = (await request.json().catch(() => null)) as MidtransWebhookPayload | null;
  if (!payload || !payload.order_id || !payload.signature_key) {
    return NextResponse.json({ error: "Payload webhook tidak valid" }, { status: 400 });
  }

  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (serverKey) {
    const expectedSig = crypto
      .createHash("sha512")
      .update(`${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`)
      .digest("hex");

    if (expectedSig !== payload.signature_key) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "MIDTRANS_SERVER_KEY belum dikonfigurasi" }, { status: 500 });
  }

  const db = readDb();
  const order = db.orders.find((o) => o.order_number === payload.order_id);
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }

  // Idempotency check
  const webhookKey = `${payload.transaction_id || payload.order_id}:${payload.transaction_status}`;
  if (order.processed_webhook_ids.includes(webhookKey)) {
    return NextResponse.json({ ok: true, idempotent: true });
  }

  const tx = payload.transaction_status;
  if (tx === "capture" || tx === "settlement") {
    if (payload.fraud_status !== "challenge") {
      order.payment_status = "paid";
      if (order.status === "pending") {
        order.status = "diproses";
      }
    }
  } else if (tx === "expire") {
    order.payment_status = "expired";
    order.status = "dibatalkan";
  } else if (tx === "cancel" || tx === "deny") {
    order.payment_status = "failed";
    order.status = "dibatalkan";
  }

  order.processed_webhook_ids.push(webhookKey);
  order.updatedAt = new Date().toISOString();
  writeDb(db);

  void dispatchOrderNotification({
    orderNumber: order.order_number,
    email: order.email,
    phone: order.no_hp,
    status: `${order.status} (${order.payment_status})`,
    total: order.total,
  });

  return NextResponse.json({
    ok: true,
    status: order.status,
    payment_status: order.payment_status,
  });
}
