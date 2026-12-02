"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, email, no_hp: noHp, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Pendaftaran gagal");
        setLoading(false);
        return;
      }
      router.push("/akun");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14 sm:px-6">
      <div className="border border-border-subtle bg-surface p-6 sm:p-8">
        <span className="font-mono text-xs text-accent">Pendaftaran</span>
        <h1 className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground">
          Buat Akun Baru
        </h1>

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
            <label htmlFor="reg-nama" className="block font-mono text-xs text-muted">
              Nama Lengkap
            </label>
            <input
              id="reg-nama"
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block font-mono text-xs text-muted">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-hp" className="block font-mono text-xs text-muted">
              Nomor WhatsApp / HP
            </label>
            <input
              id="reg-hp"
              type="tel"
              required
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              placeholder="081234567890"
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block font-mono text-xs text-muted">
              Kata Sandi (min. 8 karakter)
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground py-3 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent disabled:opacity-50"
          >
            {loading ? "Mendaftarkan..." : "Daftar"}
          </button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-4 text-center font-mono text-xs text-muted">
          Sudah memiliki akun?{" "}
          <Link href="/masuk" className="text-accent hover:underline">
            Masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
