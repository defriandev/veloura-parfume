import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: `Syarat dan ketentuan penggunaan layanan ${BRAND.name}.`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-14 sm:px-6">
      <span className="font-mono text-xs text-accent">Ketentuan Layanan</span>
      <h1 className="font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
        Syarat &amp; Ketentuan
      </h1>
      <div className="space-y-4 text-sm leading-relaxed text-muted">
        <p>
          Dengan menggunakan situs {BRAND.name}, Anda menyetujui ketentuan pemesanan, pembayaran,
          dan pengiriman berikut:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Harga produk tercantum dalam Rupiah (IDR) dan belum termasuk ongkos kirim hingga dipilih
            saat checkout.
          </li>
          <li>Pesanan diproses setelah pembayaran terkonfirmasi lunas oleh sistem pembayaran.</li>
          <li>
            Klaim kerusakan botol saat pengiriman wajib disertai video unboxing maksimal 2×24 jam
            setelah paket diterima.
          </li>
        </ul>
      </div>
    </main>
  );
}
