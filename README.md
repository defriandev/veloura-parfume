# VELOURA — Website E-Commerce Parfum 3D

Platform e-commerce parfum mewah untuk pasar Indonesia dengan pengalaman visual botol 3D interaktif menggunakan Next.js (App Router), TypeScript, Tailwind CSS, React Three Fiber, Drei, GSAP ScrollTrigger, dan Zustand.

## Fitur MVP (Tahap 1–4 Selesai)

1. **Viewer 3D & Beranda (`/`, `/demo-3d`)**:
   - `<ProductViewer3D />` dengan `useGLTF` + Draco, HDRI studio terang, `ContactShadows`, `OrbitControls` dengan damping & sentuh, poster + `useProgress`, fallback 2D otomatis, dan `prefers-reduced-motion`.
   - Hero 3D dengan **GSAP ScrollTrigger**, Koleksi Unggulan, Produk Terlaris, dan Cerita Brand.
2. **Katalog & Detail Produk (`/produk`, `/produk/[slug]`)**:
   - Grid gambar 2D ringan, filter kategori/aroma/harga/ukuran, pencarian, dan pengurutan.
   - Detail produk dengan viewer 3D, galeri 2D, pilihan ukuran `30/50/100 ml`, piramida aroma, produk terkait, metadata SEO dinamis, `schema.org Product`, dan `sitemap.xml`.
   - Terhubung ke Medusa.js Store API (`/store/products`) dengan fallback otomatis ke seed data lokal.
3. **Keranjang, Checkout, Ongkir, Pembayaran, & Akun**:
   - `/keranjang` (Zustand + sinkronisasi `/api/cart`).
   - `/checkout` (alamat Indonesia, ongkir otomatis Biteship + fallback sandbox, Midtrans Snap Sandbox + webhook SHA-512 idempotent di `/api/webhooks/midtrans`).
   - `/pesanan/[id]` (status pesanan, nomor resi, simulasi pembayaran sandbox).
   - `/masuk`, `/daftar`, `/lupa-sandi`, `/akun` (autentikasi JWT HTTP-only cookie + bcrypt, profil, buku alamat, riwayat pesanan).
4. **Panel Admin, Keamanan, & Legal (`/admin`, `/tentang`, `/kontak`, `/kebijakan-privasi`, `/syarat-ketentuan`)**:
   - CRUD produk & varian, upload file `.glb` dan poster (maks 5 MB), manajemen status pesanan & input resi, cetak label pengiriman, daftar pelanggan, dan laporan omzet.
   - Security headers & CDN cache headers di `next.config.ts`, serta rate limiting pada endpoint sensitif.

## Akun Demo QA

- **Admin**: `admin@veloura.id` / `AdminVeloura2026!`
- **Pelanggan**: `pelanggan@veloura.id` / `Pelanggan2026!`

## Cara Menjalankan Proyek

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Skrip Pengujian & Kualitas Kode

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Checklist Peluncuran Produksi

1. Set `AUTH_SECRET` acak yang kuat di environment produksi (Vercel).
2. Isi `NEXT_PUBLIC_MEDUSA_BACKEND_URL` & `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` untuk menghubungkan Medusa.js + PostgreSQL.
3. Isi `MIDTRANS_SERVER_KEY` & `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, lalu arahkan Notification URL Midtrans ke `https://domainanda.com/api/webhooks/midtrans`.
4. Isi `BITESHIP_API_KEY` untuk tarif ongkir live JNE/J&T/SiCepat.
5. Ganti penyimpanan `.data/` & `public/uploads/` ke PostgreSQL & Cloudflare R2/S3 sebelum trafik produksi tinggi.
