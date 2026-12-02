"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Package, Shield, Trash2 } from "lucide-react";
import { formatIdr } from "@/lib/types/product";

interface AccountData {
  user: {
    id: string;
    nama: string;
    email: string;
    role: "customer" | "admin";
    no_hp: string;
  } | null;
  addresses?: Array<{
    id: string;
    penerima: string;
    no_hp: string;
    alamat: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
  }>;
  orders?: Array<{
    id: string;
    order_number: string;
    total: number;
    status: string;
    payment_status: string;
    kurir: string;
    resi: string;
    createdAt: string;
  }>;
}

export default function AccountPage() {
  const router = useRouter();
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    penerima: "",
    no_hp: "",
    alamat: "",
    kecamatan: "",
    kota: "",
    provinsi: "",
    kode_pos: "",
  });

  const loadAccount = async () => {
    const res = await fetch("/api/auth/me");
    const json = (await res.json()) as AccountData;
    if (!json.user) {
      router.replace("/masuk");
      return;
    }
    setData(json);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((json: AccountData) => {
        if (!active) return;
        if (!json.user) {
          router.replace("/masuk");
          return;
        }
        setData(json);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleAddAddress = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    if (res.ok) {
      setShowAddrForm(false);
      setAddrForm({
        penerima: "",
        no_hp: "",
        alamat: "",
        kecamatan: "",
        kota: "",
        provinsi: "",
        kode_pos: "",
      });
      await loadAccount();
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAccount();
  };

  if (loading || !data?.user) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <div className="h-48 animate-pulse border border-border-subtle bg-surface" />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <span className="font-mono text-xs text-accent">Akun Saya</span>
          <h1 className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground">
            {data.user.nama}
          </h1>
          <p className="font-mono text-xs text-muted">
            {data.user.email} • {data.user.no_hp}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {data.user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 border border-accent bg-accent px-4 py-2 font-mono text-xs text-white"
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Panel Admin
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-border-subtle bg-surface px-4 py-2 font-mono text-xs text-foreground hover:border-accent"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </div>

      {/* Buku Alamat */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 font-sans text-xl font-bold text-foreground">
            <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
            Buku Alamat
          </h2>
          <button
            type="button"
            onClick={() => setShowAddrForm((v) => !v)}
            className="border border-border-subtle px-3 py-1.5 font-mono text-xs text-foreground hover:border-accent"
          >
            {showAddrForm ? "Batal" : "+ Tambah Alamat"}
          </button>
        </div>

        {showAddrForm && (
          <form
            onSubmit={handleAddAddress}
            className="grid grid-cols-1 gap-3 border border-border-subtle bg-surface p-4 sm:grid-cols-2"
          >
            <input
              required
              placeholder="Nama Penerima"
              value={addrForm.penerima}
              onChange={(e) => setAddrForm({ ...addrForm, penerima: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="No. HP (mis. 08123456789)"
              value={addrForm.no_hp}
              onChange={(e) => setAddrForm({ ...addrForm, no_hp: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Provinsi"
              value={addrForm.provinsi}
              onChange={(e) => setAddrForm({ ...addrForm, provinsi: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Kota / Kabupaten"
              value={addrForm.kota}
              onChange={(e) => setAddrForm({ ...addrForm, kota: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Kecamatan"
              value={addrForm.kecamatan}
              onChange={(e) => setAddrForm({ ...addrForm, kecamatan: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Kode Pos (5 digit)"
              value={addrForm.kode_pos}
              onChange={(e) => setAddrForm({ ...addrForm, kode_pos: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="Alamat Lengkap (Jalan, Nomor, RT/RW)"
              value={addrForm.alamat}
              onChange={(e) => setAddrForm({ ...addrForm, alamat: e.target.value })}
              className="border border-border-subtle bg-background px-3 py-2 text-xs sm:col-span-2"
            />
            <button
              type="submit"
              className="bg-foreground py-2.5 font-mono text-xs text-background sm:col-span-2"
            >
              Simpan Alamat
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(data.addresses || []).map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between border border-border-subtle bg-surface p-4"
            >
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-foreground">{addr.penerima}</p>
                <p className="font-mono text-muted">{addr.no_hp}</p>
                <p className="text-muted">
                  {addr.alamat}, Kec. {addr.kecamatan}, {addr.kota}, {addr.provinsi} {addr.kode_pos}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAddress(addr.id)}
                aria-label="Hapus alamat"
                className="text-muted hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Riwayat Pesanan & Pelacakan Resi */}
      <section className="space-y-4">
        <h2 className="inline-flex items-center gap-2 font-sans text-xl font-bold text-foreground">
          <Package className="h-4 w-4 text-accent" aria-hidden="true" />
          Riwayat Pesanan
        </h2>

        {(data.orders || []).length === 0 ? (
          <div className="border border-border-subtle bg-surface p-6 text-center font-mono text-xs text-muted">
            Belum ada pesanan.{" "}
            <Link href="/produk" className="text-accent underline">
              Mulai belanja
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle border border-border-subtle bg-surface">
            {(data.orders || []).map((order) => (
              <Link
                key={order.id}
                href={`/pesanan/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:bg-surface-elevated"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {order.order_number}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    Kurir: {order.kurir.toUpperCase()} • Resi: {order.resi || "Menunggu pengiriman"}
                  </p>
                </div>
                <div className="text-right font-mono text-xs">
                  <p className="font-semibold text-foreground">{formatIdr(order.total)}</p>
                  <p className="mt-0.5 capitalize text-accent">
                    {order.status} ({order.payment_status})
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
