import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi layanan pelanggan VELOURA.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-14 sm:px-6">
      <span className="font-mono text-xs text-accent">Hubungi Kami</span>
      <h1 className="font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
        Layanan Pelanggan
      </h1>
      <div className="space-y-3 border border-border-subtle bg-surface p-6 text-sm text-muted">
        <p>
          <strong className="text-foreground">Email:</strong> halo@veloura.id
        </p>
        <p>
          <strong className="text-foreground">WhatsApp:</strong> +62 812-0000-0001
        </p>
        <p>
          <strong className="text-foreground">Studio:</strong> Jl. Senopati No. 48, Kebayoran Baru,
          Jakarta Selatan 12190
        </p>
        <p>
          <strong className="text-foreground">Jam Operasional:</strong> Senin – Sabtu, 09.00 – 18.00
          WIB
        </p>
      </div>
    </main>
  );
}
