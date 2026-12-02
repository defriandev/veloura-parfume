"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui kata sandi");
      } else {
        setMessage(data.message || "Kata sandi berhasil diperbarui.");
      }
    } catch {
      setError("Terjadi gangguan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14 sm:px-6">
      <div className="border border-border-subtle bg-surface p-6 sm:p-8">
        <span className="font-mono text-xs text-accent">Pemulihan Akun</span>
        <h1 className="mt-1 font-sans text-3xl font-bold tracking-[-0.02em] text-foreground">
          Reset Kata Sandi
        </h1>

        {error && (
          <div className="mt-4 border border-red-500/40 bg-red-50 px-3 py-2 font-mono text-xs text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 border border-emerald-500/40 bg-emerald-50 px-3 py-2 font-mono text-xs text-emerald-800">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="block font-mono text-xs text-muted">
              Email Terdaftar
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reset-pass" className="block font-mono text-xs text-muted">
              Kata Sandi Baru (min. 8 karakter)
            </label>
            <input
              id="reset-pass"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full border border-border-subtle bg-background px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground py-3 font-mono text-xs text-background transition-colors duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Perbarui Kata Sandi"}
          </button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-4 text-center font-mono text-xs text-muted">
          <Link href="/masuk" className="text-accent hover:underline">
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
