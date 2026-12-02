"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };
      if (!res.ok) {
        setError(data.error || "Gagal masuk");
        setLoading(false);
        return;
      }
      router.push(data.user?.role === "admin" ? "/admin" : "/akun");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14 sm:px-6">
      <div className="border border-border-subtle bg-surface p-6 sm:p-8">
        <span className="font-mono text-xs text-accent">Akun Pelanggan</span>
        <h1 className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground">
          Masuk ke VELOURA
        </h1>
        <p className="mt-2 text-xs text-muted">
          Pantau riwayat pesanan, resi pengiriman, dan buku alamat Anda.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 border border-red-500/40 bg-red-50 px-3 py-2 font-mono text-xs text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block font-mono text-xs text-muted">
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full border border-border-subtle bg-background py-2.5 pr-3 pl-9 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block font-mono text-xs text-muted">
                Kata Sandi
              </label>
              <Link
                href="/lupa-sandi"
                className="font-mono text-[11px] text-accent hover:underline"
              >
                Lupa sandi?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-border-subtle bg-background py-2.5 pr-3 pl-9 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground py-3 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-4 text-center font-mono text-xs text-muted">
          Belum punya akun?{" "}
          <Link href="/daftar" className="text-accent hover:underline">
            Daftar sekarang
          </Link>
        </div>

        {/* Informasi Akun Demo untuk QA */}
        <div className="mt-5 border border-border-subtle bg-background p-3 font-mono text-[11px] text-muted">
          <p className="font-medium text-foreground">Akun Demo QA:</p>
          <p className="mt-1">
            Pelanggan:{" "}
            <button
              type="button"
              onClick={() => {
                setEmail("pelanggan@veloura.id");
                setPassword("Pelanggan2026!");
              }}
              className="text-accent underline"
            >
              pelanggan@veloura.id
            </button>
          </p>
          <p>
            Admin:{" "}
            <button
              type="button"
              onClick={() => {
                setEmail("admin@veloura.id");
                setPassword("AdminVeloura2026!");
              }}
              className="text-accent underline"
            >
              admin@veloura.id
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
