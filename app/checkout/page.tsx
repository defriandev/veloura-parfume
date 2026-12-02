"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Truck } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatIdr } from "@/lib/types/product";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface ShippingOption {
  kurir: string;
  layanan: string;
  deskripsi: string;
  etd: string;
  ongkir: number;
}

const PROVINCES = [
  "DKI Jakarta",
  "Jawa Barat",
  "Banten",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Bali",
  "Sumatera Utara",
  "Sulawesi Selatan",
  "Kalimantan Timur",
];

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [form, setForm] = useState({
    penerima: "",
    email: "",
    no_hp: "",
    provinsi: "DKI Jakarta",
    kota: "",
    kecamatan: "",
    kode_pos: "",
    alamat: "",
  });

  const [rates, setRates] = useState<ShippingOption[]>([]);
  const [selectedRate, setSelectedRate] = useState<ShippingOption | null>(null);
  const [loadingRates, setLoadingRates] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState("");

  // Auto-isi jika user sudah login
  useEffect(() => {
    void fetch("/api/auth/me")
      .then((r) => r.json())
      .then(
        (json: {
          user?: { nama: string; email: string; no_hp: string } | null;
          addresses?: Array<{
            penerima: string;
            no_hp: string;
            provinsi: string;
            kota: string;
            kecamatan: string;
            kode_pos: string;
            alamat: string;
          }>;
        }) => {
          if (json.user) {
            const addr = json.addresses?.[0];
            setForm((prev) => ({
              ...prev,
              penerima: addr?.penerima || json.user?.nama || "",
              email: json.user?.email || "",
              no_hp: addr?.no_hp || json.user?.no_hp || "",
              provinsi: addr?.provinsi || prev.provinsi,
              kota: addr?.kota || "",
              kecamatan: addr?.kecamatan || "",
              kode_pos: addr?.kode_pos || "",
              alamat: addr?.alamat || "",
            }));
          }
        }
      )
      .catch(() => undefined);
  }, []);

  const totalItems = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.priceIdr * i.qty, 0);

  const handleCheckRates = async () => {
    setError("");
    if (!form.kota || !form.kecamatan || !/^\d{5}$/.test(form.kode_pos)) {
      setError("Lengkapi kota, kecamatan, dan kode pos 5 digit untuk cek ongkir.");
      return;
    }

    setLoadingRates(true);
    try {
      const res = await fetch("/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provinsi: form.provinsi,
          kota: form.kota,
          kecamatan: form.kecamatan,
          kode_pos: form.kode_pos,
          totalItems: Math.max(1, totalItems),
        }),
      });
      const json = (await res.json()) as {
        rates?: ShippingOption[];
        error?: string;
      };
      if (!res.ok || !json.rates) {
        setError(json.error || "Gagal mengambil ongkos kirim");
      } else {
        setRates(json.rates);
        setSelectedRate(json.rates[0] || null);
      }
    } catch {
      setError("Gagal menghubungi layanan ongkir");
    } finally {
      setLoadingRates(false);
    }
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Keranjang belanja kosong.");
      return;
    }
    if (!selectedRate) {
      setError("Silakan cek dan pilih kurir pengiriman terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          kurir: selectedRate.kurir,
          layanan: selectedRate.layanan,
          voucherCode: appliedVoucher?.code,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            qty: i.qty,
          })),
        }),
      });
      const json = (await res.json()) as {
        order?: {
          id: string;
          snap_token?: string | null;
          snap_redirect_url?: string | null;
        };
        error?: string;
      };

      if (!res.ok || !json.order) {
        setError(json.error || "Checkout gagal. Periksa kembali data Anda.");
        setSubmitting(false);
        return;
      }

      const orderId = json.order.id;
      const snapToken = json.order.snap_token;
      clearCart();

      if (
        typeof window !== "undefined" &&
        window.snap &&
        snapToken &&
        !snapToken.startsWith("sandbox_")
      ) {
        window.snap.pay(snapToken, {
          onSuccess: () => router.push(`/pesanan/${orderId}`),
          onPending: () => router.push(`/pesanan/${orderId}`),
          onError: () => router.push(`/pesanan/${orderId}`),
          onClose: () => router.push(`/pesanan/${orderId}`),
        });
        return;
      }

      router.push(`/pesanan/${orderId}`);
    } catch {
      setError("Terjadi gangguan jaringan saat membuat pesanan.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <p className="font-serif text-2xl italic text-foreground">
          Tidak ada item untuk di-checkout
        </p>
        <Link
          href="/produk"
          className="border border-accent bg-accent px-6 py-3 font-mono text-xs text-white"
        >
          Kembali ke Katalog
        </Link>
      </main>
    );
  }

  const handleApplyVoucher = async () => {
    setVoucherError("");
    const res = await fetch("/api/vouchers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: voucherInput, subtotal }),
    });
    const json = (await res.json()) as {
      code?: string;
      discount?: number;
      error?: string;
    };
    if (!res.ok || !json.code || typeof json.discount !== "number") {
      setAppliedVoucher(null);
      setVoucherError(json.error || "Voucher tidak valid");
    } else {
      setAppliedVoucher({ code: json.code, discount: json.discount });
    }
  };

  const ongkir = selectedRate?.ongkir || 0;
  const discount = appliedVoucher?.discount || 0;
  const grandTotal = Math.max(0, subtotal + ongkir - discount);
  const midtransClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const midtransSnapSrc =
    process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      {midtransClientKey && (
        <Script
          src={midtransSnapSrc}
          data-client-key={midtransClientKey}
          strategy="afterInteractive"
        />
      )}
      <div className="border-b border-border-subtle pb-5">
        <span className="font-mono text-xs text-accent">Checkout Tamu / Akun</span>
        <h1 className="mt-1 font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
          Pengiriman &amp; Pembayaran
        </h1>
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-500/40 bg-red-50 px-4 py-3 font-mono text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleCheckout}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
      >
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4 border border-border-subtle bg-surface p-6">
            <h2 className="font-sans text-lg font-bold text-foreground">1. Alamat Pengiriman</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Nama Penerima"
                value={form.penerima}
                onChange={(e) => setForm({ ...form, penerima: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email (untuk bukti pesanan)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="No. WhatsApp / HP"
                value={form.no_hp}
                onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <select
                value={form.provinsi}
                onChange={(e) => setForm({ ...form, provinsi: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              >
                {PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Kota / Kabupaten (mis. Jakarta Selatan)"
                value={form.kota}
                onChange={(e) => setForm({ ...form, kota: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Kecamatan (mis. Kebayoran Baru)"
                value={form.kecamatan}
                onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Kode Pos (5 digit, mis. 12190)"
                value={form.kode_pos}
                onChange={(e) => setForm({ ...form, kode_pos: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Alamat Lengkap (Jalan, Nomor, Patokan)"
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                className="border border-border-subtle bg-background px-3 py-2.5 text-sm sm:col-span-2"
              />
            </div>
          </section>

          <section className="space-y-4 border border-border-subtle bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-sans text-lg font-bold text-foreground">
                <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                2. Kurir &amp; Ongkos Kirim (Biteship / Sandbox)
              </h2>
              <button
                type="button"
                onClick={handleCheckRates}
                disabled={loadingRates}
                className="border border-accent px-4 py-2 font-mono text-xs text-accent transition-colors hover:bg-accent hover:text-white"
              >
                {loadingRates ? "Menghitung..." : "Cek Ongkir"}
              </button>
            </div>

            {rates.length === 0 ? (
              <p className="font-mono text-xs text-muted">
                Klik &ldquo;Cek Ongkir&rdquo; setelah mengisi kota, kecamatan, dan kode pos.
              </p>
            ) : (
              <div className="space-y-2">
                {rates.map((r) => {
                  const active =
                    selectedRate?.kurir === r.kurir && selectedRate?.layanan === r.layanan;
                  return (
                    <label
                      key={`${r.kurir}-${r.layanan}`}
                      className={`flex cursor-pointer items-center justify-between border p-3 text-xs ${
                        active
                          ? "border-accent bg-surface-elevated"
                          : "border-border-subtle bg-background"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping-rate"
                          checked={active}
                          onChange={() => setSelectedRate(r)}
                          className="accent-accent"
                        />
                        <span>
                          <strong className="text-foreground">{r.deskripsi}</strong>{" "}
                          <span className="font-mono text-muted">({r.etd})</span>
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {formatIdr(r.ongkir)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-5 border border-border-subtle bg-surface p-6 lg:col-span-5">
          <h2 className="font-sans text-lg font-bold text-foreground">Ringkasan Pesanan</h2>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {items.map((item) => (
              <div key={item.variantId} className="flex justify-between py-3 text-xs">
                <div>
                  <p className="font-semibold text-foreground">{item.name}</p>
                  <p className="font-mono text-muted">
                    {item.sizeMl} ml × {item.qty}
                  </p>
                </div>
                <span className="font-mono text-foreground">
                  {formatIdr(item.priceIdr * item.qty)}
                </span>
              </div>
            ))}
          </div>

          {/* Kode Voucher / Promo (Fase 2) */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                placeholder="Kode promo (mis. VELOURA10)"
                className="flex-1 border border-border-subtle bg-background px-3 py-2 font-mono text-xs uppercase"
              />
              <button
                type="button"
                onClick={() => void handleApplyVoucher()}
                className="border border-border-subtle bg-background px-3 py-2 font-mono text-xs hover:border-accent"
              >
                Pakai
              </button>
            </div>
            {voucherError && <p className="font-mono text-[11px] text-red-600">{voucherError}</p>}
            {appliedVoucher && (
              <p className="font-mono text-[11px] text-emerald-700">
                Voucher {appliedVoucher.code} aktif (-{formatIdr(discount)})
              </p>
            )}
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatIdr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Ongkos Kirim</span>
              <span>{selectedRate ? formatIdr(ongkir) : "—"}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Diskon ({appliedVoucher?.code})</span>
                <span>-{formatIdr(discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border-subtle pt-3 text-sm font-bold text-foreground">
              <span>Total Bayar</span>
              <span>{formatIdr(grandTotal)}</span>
            </div>
          </div>

          <p className="font-mono text-[11px] text-muted">
            Metode tersedia di Midtrans Snap Sandbox: QRIS, Virtual Account (BCA/BNI/BRI/Mandiri),
            E-Wallet (GoPay/ShopeePay), dan Kartu Kredit.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-foreground py-3.5 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent disabled:opacity-50"
          >
            {submitting ? "Membuat Pesanan..." : "Buat Pesanan & Bayar (Midtrans)"}
          </button>
        </aside>
      </form>
    </main>
  );
}
