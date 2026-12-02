"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { formatIdr } from "@/lib/types/product";

interface OrderDetail {
  id: string;
  order_number: string;
  email: string;
  penerima: string;
  no_hp: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kode_pos: string;
  kurir: string;
  layanan: string;
  ongkir: number;
  subtotal: number;
  total: number;
  status: string;
  resi: string;
  payment_status: "unpaid" | "paid" | "expired" | "failed";
  snap_redirect_url: string | null;
  items: Array<{
    name: string;
    sizeMl: number;
    qty: number;
    harga_satuan: number;
  }>;
  createdAt: string;
}

export default function OrderStatusPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/orders/${encodeURIComponent(params.id)}`)
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const json = (await res.json()) as { order: OrderDetail };
          if (active) setOrder(json.order);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  const simulatePayment = async (action: "pay" | "fail" | "expire") => {
    setUpdating(true);
    const res = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const json = (await res.json()) as { order: OrderDetail };
      setOrder(json.order);
    }
    setUpdating(false);
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14">
        <div className="h-64 animate-pulse border border-border-subtle bg-surface" />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <p className="font-serif text-2xl">Pesanan tidak ditemukan</p>
        <Link href="/produk" className="font-mono text-xs text-accent underline">
          Kembali ke Katalog
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div>
            <span className="font-mono text-xs text-accent">Konfirmasi &amp; Status Pesanan</span>
            <h1 className="mt-1 font-sans text-3xl font-bold text-foreground">
              {order.order_number}
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 font-mono text-xs">
            {order.payment_status === "paid" ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Lunas ({order.status})
              </span>
            ) : order.payment_status === "unpaid" ? (
              <span className="inline-flex items-center gap-1.5 text-amber-700">
                <Clock className="h-4 w-4" aria-hidden="true" />
                Menunggu Pembayaran
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-700">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                {order.payment_status} ({order.status})
              </span>
            )}
          </div>
        </div>

        {/* Simulasi Pembayaran Midtrans Sandbox */}
        {order.payment_status === "unpaid" && (
          <div className="mt-6 border border-accent/40 bg-surface-elevated p-4">
            <p className="font-mono text-xs font-semibold text-foreground">
              Pembayaran Midtrans Sandbox (QRIS / Virtual Account / E-Wallet)
            </p>
            <p className="mt-1 text-xs text-muted">
              Bukti pesanan akan dikirim ke {order.email} / WhatsApp {order.no_hp}. Gunakan tombol
              simulasi di bawah untuk menguji alur pembayaran:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {order.snap_redirect_url && (
                <a
                  href={order.snap_redirect_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-accent px-4 py-2 font-mono text-xs text-white"
                >
                  Buka Midtrans Snap
                </a>
              )}
              <button
                type="button"
                disabled={updating}
                onClick={() => simulatePayment("pay")}
                className="bg-foreground px-4 py-2 font-mono text-xs text-background hover:bg-accent"
              >
                Simulasi Bayar Berhasil
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => simulatePayment("fail")}
                className="border border-border-subtle bg-background px-4 py-2 font-mono text-xs text-muted hover:text-red-600"
              >
                Simulasi Gagal
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => simulatePayment("expire")}
                className="border border-border-subtle bg-background px-4 py-2 font-mono text-xs text-muted"
              >
                Simulasi Kedaluwarsa
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-1 text-xs">
            <p className="font-mono text-muted">Penerima &amp; Alamat</p>
            <p className="font-semibold text-foreground">{order.penerima}</p>
            <p className="text-muted">{order.no_hp}</p>
            <p className="text-muted">
              {order.alamat}, Kec. {order.kecamatan}, {order.kota}, {order.provinsi}{" "}
              {order.kode_pos}
            </p>
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-mono text-muted">Pengiriman</p>
            <p className="font-semibold uppercase text-foreground">
              {order.kurir} — {order.layanan}
            </p>
            <p className="font-mono text-muted">
              No. Resi: {order.resi || "Akan diinput setelah diproses"}
            </p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between py-3 text-xs">
              <span>
                {item.name} ({item.sizeMl} ml) × {item.qty}
              </span>
              <span className="font-mono">{formatIdr(item.harga_satuan * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1.5 font-mono text-xs">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatIdr(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Ongkir</span>
            <span>{formatIdr(order.ongkir)}</span>
          </div>
          <div className="flex justify-between pt-2 text-sm font-bold text-foreground">
            <span>Total</span>
            <span>{formatIdr(order.total)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
