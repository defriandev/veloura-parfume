import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: `Kebijakan privasi dan perlindungan data pribadi ${BRAND.name} sesuai UU PDP Indonesia.`,
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-14 sm:px-6">
      <span className="font-mono text-xs text-accent">Kepatuhan UU PDP</span>
      <h1 className="font-sans text-4xl font-bold tracking-[-0.02em] text-foreground">
        Kebijakan Privasi
      </h1>
      <p className="text-sm leading-relaxed text-muted">
        {BRAND.name} berkomitmen melindungi data pribadi Anda sesuai Undang-Undang Nomor 27 Tahun
        2022 tentang Pelindungan Data Pribadi (UU PDP) Republik Indonesia.
      </p>
      <div className="space-y-4 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-sans text-base font-bold text-foreground">
            1. Data yang Dikumpulkan
          </h2>
          <p className="mt-1">
            Kami mengumpulkan nama, alamat email, nomor telepon, dan alamat pengiriman yang Anda
            berikan saat mendaftar akun atau melakukan pemesanan.
          </p>
        </section>
        <section>
          <h2 className="font-sans text-base font-bold text-foreground">
            2. Keamanan Data Pembayaran
          </h2>
          <p className="mt-1">
            {BRAND.name} tidak pernah menyimpan data kartu kredit atau kredensial perbankan Anda.
            Seluruh proses pembayaran ditangani langsung oleh mitra gateway tersertifikasi
            (Midtrans).
          </p>
        </section>
        <section>
          <h2 className="font-sans text-base font-bold text-foreground">3. Hak Subjek Data</h2>
          <p className="mt-1">
            Anda berhak mengakses, memperbarui, atau meminta penghapusan data pribadi Anda kapan
            saja dengan menghubungi halo@veloura.id.
          </p>
        </section>
      </div>
    </main>
  );
}
