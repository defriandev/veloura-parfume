"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Printer, Trash2, Upload } from "lucide-react";
import { formatIdr, type PerfumeProduct } from "@/lib/types/product";

interface AdminOrder {
  id: string;
  order_number: string;
  penerima: string;
  no_hp: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kode_pos: string;
  kurir: string;
  layanan: string;
  total: number;
  status: string;
  payment_status: string;
  resi: string;
  items: Array<{ name: string; sizeMl: number; qty: number }>;
}

interface AdminCustomer {
  id: string;
  nama: string;
  email: string;
  no_hp: string;
  createdAt: string;
}

interface OverviewPayload {
  summary: {
    totalRevenue: number;
    paidOrdersCount: number;
    totalOrdersCount: number;
    totalProducts: number;
    totalCustomers: number;
  };
  products: PerfumeProduct[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
}

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [tab, setTab] = useState<"ringkasan" | "produk" | "pesanan" | "pelanggan">("ringkasan");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);

  const [prodForm, setProdForm] = useState({
    name: "",
    slug: "",
    subtitle: "Extrait de Parfum — Hangat, Elegan",
    description: "Parfum mewah dengan botol kaca 3D interaktif.",
    category: "unisex" as "pria" | "wanita" | "unisex",
    scentFamily: "amber" as "amber" | "woody" | "floral" | "citrus" | "spicy",
    longevity: "8–10 jam",
    sillage: "Sedang hingga Kuat",
    liquid_color: "#C87D32",
    model_3d_url: "/models/veloura-hero.glb",
    poster_url: "/images/products/veloura-hero.png",
    topNotes: "Bergamot, Lada Hitam",
    middleNotes: "Mawar, Labdanum",
    baseNotes: "Amber, Cendana",
    price30: 650000,
    stock30: 15,
    price50: 950000,
    stock50: 20,
    price100: 1550000,
    stock100: 10,
  });

  const loadData = async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 403 || res.status === 401) {
      router.replace("/masuk");
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as OverviewPayload;
      setData(json);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 403 || res.status === 401) {
          router.replace("/masuk");
          return;
        }
        if (res.ok) {
          const json = (await res.json()) as OverviewPayload;
          if (active) setData(json);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleUploadFile = async (file: File | undefined, field: "model_3d_url" | "poster_url") => {
    if (!file) return;
    setNotice("Mengunggah file...");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = (await res.json()) as { url?: string; error?: string };
    if (res.ok && json.url) {
      setProdForm((prev) => ({ ...prev, [field]: json.url as string }));
      setNotice(`File berhasil diunggah: ${json.url}`);
    } else {
      setNotice(json.error || "Gagal mengunggah file");
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prodForm),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice(json.error || "Gagal menyimpan produk");
      return;
    }
    setNotice("Produk berhasil disimpan!");
    setProdForm((p) => ({ ...p, name: "", slug: "" }));
    await loadData();
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadData();
  };

  const handleUpdateOrder = async (id: string, status: string, resi: string) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, resi }),
    });
    setNotice("Status pesanan diperbarui.");
    await loadData();
  };

  if (loading || !data) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14">
        <div className="h-64 animate-pulse border border-border-subtle bg-surface" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <span className="font-mono text-xs text-accent">Panel Admin</span>
          <h1 className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground">
            Manajemen Toko VELOURA
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["ringkasan", "Ringkasan"],
              ["produk", "Produk & 3D"],
              ["pesanan", "Pesanan"],
              ["pelanggan", "Pelanggan"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`border px-4 py-2 font-mono text-xs ${
                tab === key
                  ? "border-accent bg-accent text-white"
                  : "border-border-subtle bg-surface text-foreground hover:border-accent"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="border border-accent/40 bg-surface-elevated px-4 py-2.5 font-mono text-xs text-foreground">
          {notice}
        </div>
      )}

      {/* TAB 1: RINGKASAN & LAPORAN */}
      {tab === "ringkasan" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-border-subtle bg-surface p-5">
            <p className="font-mono text-xs text-muted">Total Omzet (Lunas)</p>
            <p className="mt-2 font-sans text-2xl font-bold text-foreground">
              {formatIdr(data.summary.totalRevenue)}
            </p>
          </div>
          <div className="border border-border-subtle bg-surface p-5">
            <p className="font-mono text-xs text-muted">Pesanan Lunas / Total</p>
            <p className="mt-2 font-sans text-2xl font-bold text-foreground">
              {data.summary.paidOrdersCount} / {data.summary.totalOrdersCount}
            </p>
          </div>
          <div className="border border-border-subtle bg-surface p-5">
            <p className="font-mono text-xs text-muted">Jumlah Produk</p>
            <p className="mt-2 font-sans text-2xl font-bold text-foreground">
              {data.summary.totalProducts}
            </p>
          </div>
          <div className="border border-border-subtle bg-surface p-5">
            <p className="font-mono text-xs text-muted">Pelanggan Terdaftar</p>
            <p className="mt-2 font-sans text-2xl font-bold text-foreground">
              {data.summary.totalCustomers}
            </p>
          </div>
        </section>
      )}

      {/* TAB 2: CRUD PRODUK & UPLOAD .GLB */}
      {tab === "produk" && (
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProduct}
            className="space-y-3 border border-border-subtle bg-surface p-5 lg:col-span-5"
          >
            <h2 className="font-sans text-lg font-bold text-foreground">
              Tambah / Perbarui Produk
            </h2>

            <input
              required
              placeholder="Nama Produk"
              value={prodForm.name}
              onChange={(e) => {
                const name = e.target.value;
                const slug = name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "");
                setProdForm({ ...prodForm, name, slug });
              }}
              className="w-full border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Slug URL (huruf-kecil-strip)"
              value={prodForm.slug}
              onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })}
              className="w-full border border-border-subtle bg-background px-3 py-2 font-mono text-xs"
            />
            <input
              required
              placeholder="Subjudul"
              value={prodForm.subtitle}
              onChange={(e) => setProdForm({ ...prodForm, subtitle: e.target.value })}
              className="w-full border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Deskripsi"
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              className="w-full border border-border-subtle bg-background px-3 py-2 text-xs"
            />

            <div className="grid grid-cols-3 gap-2">
              <select
                value={prodForm.category}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    category: e.target.value as "pria" | "wanita" | "unisex",
                  })
                }
                className="border border-border-subtle bg-background px-2 py-2 font-mono text-xs"
              >
                <option value="unisex">Unisex</option>
                <option value="pria">Pria</option>
                <option value="wanita">Wanita</option>
              </select>
              <select
                value={prodForm.scentFamily}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    scentFamily: e.target.value as
                      "amber" | "woody" | "floral" | "citrus" | "spicy",
                  })
                }
                className="border border-border-subtle bg-background px-2 py-2 font-mono text-xs"
              >
                <option value="amber">Amber</option>
                <option value="woody">Woody</option>
                <option value="floral">Floral</option>
                <option value="citrus">Citrus</option>
                <option value="spicy">Spicy</option>
              </select>
              <input
                type="color"
                value={prodForm.liquid_color}
                onChange={(e) => setProdForm({ ...prodForm, liquid_color: e.target.value })}
                title="Warna cairan"
                className="h-9 w-full border border-border-subtle bg-background p-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center justify-center gap-1.5 border border-border-subtle bg-background px-2 py-2 font-mono text-[11px] hover:border-accent">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload .GLB
                <input
                  type="file"
                  accept=".glb"
                  className="hidden"
                  onChange={(e) => void handleUploadFile(e.target.files?.[0], "model_3d_url")}
                />
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 border border-border-subtle bg-background px-2 py-2 font-mono text-[11px] hover:border-accent">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload Poster
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => void handleUploadFile(e.target.files?.[0], "poster_url")}
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
              <input
                type="number"
                value={prodForm.price30}
                onChange={(e) => setProdForm({ ...prodForm, price30: Number(e.target.value) })}
                placeholder="Harga 30ml"
                className="border border-border-subtle bg-background px-2 py-1.5"
              />
              <input
                type="number"
                value={prodForm.price50}
                onChange={(e) => setProdForm({ ...prodForm, price50: Number(e.target.value) })}
                placeholder="Harga 50ml"
                className="border border-border-subtle bg-background px-2 py-1.5"
              />
              <input
                type="number"
                value={prodForm.price100}
                onChange={(e) => setProdForm({ ...prodForm, price100: Number(e.target.value) })}
                placeholder="Harga 100ml"
                className="border border-border-subtle bg-background px-2 py-1.5"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-foreground py-2.5 font-mono text-xs text-background hover:bg-accent"
            >
              Simpan Produk
            </button>
          </form>

          <div className="divide-y divide-border-subtle border border-border-subtle bg-surface lg:col-span-7">
            {data.products.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.poster_url}
                    alt={p.name}
                    className="h-12 w-12 border border-border-subtle bg-background object-contain p-1"
                  />
                  <div>
                    <p className="font-sans text-sm font-bold text-foreground">{p.name}</p>
                    <p className="font-mono text-[11px] text-muted">
                      /{p.slug} • Stok 50ml: {p.variants[1]?.stock ?? 0}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteProduct(p.id)}
                  aria-label={`Hapus ${p.name}`}
                  className="text-muted hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: PESANAN, INPUT RESI, & CETAK LABEL */}
      {tab === "pesanan" && (
        <section className="space-y-4">
          {data.orders.length === 0 ? (
            <div className="border border-border-subtle bg-surface p-8 text-center font-mono text-xs text-muted">
              Belum ada pesanan masuk.
            </div>
          ) : (
            <div className="divide-y divide-border-subtle border border-border-subtle bg-surface">
              {data.orders.map((order) => (
                <OrderAdminRow
                  key={order.id}
                  order={order}
                  onSave={handleUpdateOrder}
                  onPrint={() => setPrintOrder(order)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: PELANGGAN */}
      {tab === "pelanggan" && (
        <section className="divide-y divide-border-subtle border border-border-subtle bg-surface">
          {data.customers.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">{c.nama}</p>
                <p className="font-mono text-muted">
                  {c.email} • {c.no_hp}
                </p>
              </div>
              <span className="font-mono text-[11px] text-muted">
                Bergabung: {c.createdAt.slice(0, 10)}
              </span>
            </div>
          ))}
        </section>
      )}

      {/* MODAL CETAK LABEL PENGIRIMAN */}
      {printOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border border-foreground bg-white p-6 text-xs text-black">
            <div className="border-b border-black pb-3">
              <p className="font-bold text-base">LABEL PENGIRIMAN — VELOURA</p>
              <p className="font-mono">
                {printOrder.order_number} | {printOrder.kurir.toUpperCase()} {printOrder.layanan}
              </p>
            </div>
            <div className="my-4 space-y-1">
              <p className="font-bold">Kepada: {printOrder.penerima}</p>
              <p>{printOrder.no_hp}</p>
              <p>
                {printOrder.alamat}, Kec. {printOrder.kecamatan}, {printOrder.kota},{" "}
                {printOrder.provinsi} {printOrder.kode_pos}
              </p>
            </div>
            <div className="border-t border-black pt-3">
              <p className="font-bold">Isi Paket:</p>
              {printOrder.items.map((it, i) => (
                <p key={i}>
                  • {it.name} ({it.sizeMl} ml) × {it.qty}
                </p>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setPrintOrder(null)}
                className="border border-gray-400 px-3 py-1.5 font-mono"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 bg-black px-4 py-1.5 font-mono text-white"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function OrderAdminRow({
  order,
  onSave,
  onPrint,
}: {
  order: AdminOrder;
  onSave: (id: string, status: string, resi: string) => Promise<void>;
  onPrint: () => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [resi, setResi] = useState(order.resi);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="space-y-1 text-xs">
        <p className="font-mono font-semibold text-foreground">
          {order.order_number} — {order.penerima} ({formatIdr(order.total)})
        </p>
        <p className="font-mono text-[11px] text-muted">
          Pembayaran: {order.payment_status} • Kurir: {order.kurir.toUpperCase()} {order.layanan}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-border-subtle bg-background px-2 py-1.5 font-mono text-xs"
        >
          <option value="pending">pending</option>
          <option value="diproses">diproses</option>
          <option value="dikirim">dikirim</option>
          <option value="selesai">selesai</option>
          <option value="dibatalkan">dibatalkan</option>
        </select>
        <input
          value={resi}
          onChange={(e) => setResi(e.target.value)}
          placeholder="Input No. Resi"
          className="w-36 border border-border-subtle bg-background px-2 py-1.5 font-mono text-xs"
        />
        <button
          type="button"
          onClick={() => void onSave(order.id, status, resi)}
          className="bg-foreground px-3 py-1.5 font-mono text-xs text-background hover:bg-accent"
        >
          Simpan
        </button>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-1 border border-border-subtle px-3 py-1.5 font-mono text-xs hover:border-accent"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Label
        </button>
      </div>
    </div>
  );
}
