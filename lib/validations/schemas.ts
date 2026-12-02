import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

export const registerSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid"),
  no_hp: z
    .string()
    .trim()
    .min(9, "Nomor HP tidak valid")
    .max(16)
    .regex(/^[0-9+]+$/, "Nomor HP hanya boleh angka"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter"),
});

export const addressSchema = z.object({
  penerima: z.string().trim().min(2, "Nama penerima wajib diisi").max(80),
  no_hp: z
    .string()
    .trim()
    .min(9, "Nomor HP wajib diisi")
    .max(16)
    .regex(/^[0-9+]+$/, "Nomor HP hanya boleh angka"),
  alamat: z.string().trim().min(8, "Alamat lengkap minimal 8 karakter").max(300),
  kecamatan: z.string().trim().min(2, "Kecamatan wajib diisi").max(80),
  kota: z.string().trim().min(2, "Kota/Kabupaten wajib diisi").max(80),
  provinsi: z.string().trim().min(2, "Provinsi wajib diisi").max(80),
  kode_pos: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Kode pos harus 5 digit"),
});

export const shippingRateSchema = z.object({
  provinsi: z.string().trim().min(2),
  kota: z.string().trim().min(2),
  kecamatan: z.string().trim().min(2),
  kode_pos: z
    .string()
    .trim()
    .regex(/^\d{5}$/),
  totalItems: z.number().int().min(1).max(100),
});

export const checkoutSchema = addressSchema.extend({
  email: z.string().trim().email("Email untuk bukti pesanan tidak valid"),
  kurir: z.string().trim().min(2, "Pilih kurir pengiriman"),
  layanan: z.string().trim().min(1, "Pilih layanan pengiriman"),
  voucherCode: z.string().trim().max(32).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        qty: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Keranjang tidak boleh kosong"),
});

export const reviewSchema = z.object({
  product_id: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  komentar: z.string().trim().min(4, "Ulasan minimal 4 karakter").max(500),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  subtitle: z.string().trim().min(2).max(160),
  description: z.string().trim().min(10).max(1000),
  category: z.enum(["pria", "wanita", "unisex"]),
  scentFamily: z.enum(["amber", "woody", "floral", "citrus", "spicy"]),
  longevity: z.string().trim().min(2).max(60),
  sillage: z.string().trim().min(2).max(60),
  liquid_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format hex #RRGGBB"),
  model_3d_url: z.string().trim().min(1),
  poster_url: z.string().trim().min(1),
  topNotes: z.string().trim().min(2),
  middleNotes: z.string().trim().min(2),
  baseNotes: z.string().trim().min(2),
  price30: z.number().int().min(50000),
  stock30: z.number().int().min(0),
  price50: z.number().int().min(50000),
  stock50: z.number().int().min(0),
  price100: z.number().int().min(50000),
  stock100: z.number().int().min(0),
});
