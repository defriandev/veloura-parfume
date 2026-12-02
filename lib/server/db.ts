import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { SEED_PRODUCTS } from "@/lib/data/products";
import type { PerfumeProduct } from "@/lib/types/product";

export interface UserRecord {
  id: string;
  nama: string;
  email: string;
  password_hash: string;
  role: "customer" | "admin";
  no_hp: string;
  createdAt: string;
}

export interface AddressRecord {
  id: string;
  user_id: string;
  penerima: string;
  no_hp: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kode_pos: string;
  is_default: boolean;
}

export interface OrderItemRecord {
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  sizeMl: number;
  qty: number;
  harga_satuan: number;
}

export type OrderStatus = "pending" | "diproses" | "dikirim" | "selesai" | "dibatalkan";

export type PaymentStatus = "unpaid" | "paid" | "expired" | "failed";

export interface ReviewRecord {
  id: string;
  product_id: string;
  user_id: string;
  author_name: string;
  rating: number;
  komentar: string;
  createdAt: string;
}

export interface VoucherRecord {
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxDiscountIdr: number;
  minSubtotalIdr: number;
  active: boolean;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string;
  penerima: string;
  no_hp: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  provinsi: string;
  kode_pos: string;
  kurir: string;
  layanan: string;
  ongkir: number;
  subtotal: number;
  discount?: number;
  voucher_code?: string;
  total: number;
  status: OrderStatus;
  resi: string;
  payment_status: PaymentStatus;
  snap_token: string | null;
  snap_redirect_url: string | null;
  items: OrderItemRecord[];
  processed_webhook_ids: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CartRecord {
  sessionId: string;
  items: Array<{
    productId: string;
    slug: string;
    name: string;
    variantId: string;
    sizeMl: number;
    priceIdr: number;
    posterUrl: string;
    qty: number;
  }>;
  updatedAt: string;
}

interface DatabaseSchema {
  users: UserRecord[];
  addresses: AddressRecord[];
  products: PerfumeProduct[];
  orders: OrderRecord[];
  carts: Record<string, CartRecord>;
  reviews: ReviewRecord[];
  vouchers: VoucherRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "veloura-db.json");

function createInitialDb(): DatabaseSchema {
  const adminHash = bcrypt.hashSync("AdminVeloura2026!", 10);
  const customerHash = bcrypt.hashSync("Pelanggan2026!", 10);

  return {
    users: [
      {
        id: "usr_admin_1",
        nama: "Admin VELOURA",
        email: "admin@veloura.id",
        password_hash: adminHash,
        role: "admin",
        no_hp: "081200000001",
        createdAt: "2026-12-01T00:00:00Z",
      },
      {
        id: "usr_cust_1",
        nama: "Rani Kusuma",
        email: "pelanggan@veloura.id",
        password_hash: customerHash,
        role: "customer",
        no_hp: "081234567890",
        createdAt: "2026-12-01T00:00:00Z",
      },
    ],
    addresses: [
      {
        id: "addr_1",
        user_id: "usr_cust_1",
        penerima: "Rani Kusuma",
        no_hp: "081234567890",
        alamat: "Jl. Senopati No. 48, Kebayoran Baru",
        kecamatan: "Kebayoran Baru",
        kota: "Jakarta Selatan",
        provinsi: "DKI Jakarta",
        kode_pos: "12190",
        is_default: true,
      },
    ],
    products: SEED_PRODUCTS,
    orders: [],
    carts: {},
    reviews: [
      {
        id: "rev_1",
        product_id: "prod_ambre_nocturne",
        user_id: "usr_cust_1",
        author_name: "Rani Kusuma",
        rating: 5,
        komentar:
          "Aroma amber dan cendananya sangat halus, tahan lebih dari 10 jam di ruangan ber-AC maupun luar ruangan.",
        createdAt: "2026-11-25T10:00:00Z",
      },
      {
        id: "rev_2",
        product_id: "prod_rose_de_java",
        user_id: "usr_cust_1",
        author_name: "Nadia Pratama",
        rating: 5,
        komentar: "Mawar yang elegan dan tidak terlalu manis, cocok untuk acara malam.",
        createdAt: "2026-11-26T14:30:00Z",
      },
    ],
    vouchers: [
      {
        code: "VELOURA10",
        type: "percent",
        value: 10,
        maxDiscountIdr: 150000,
        minSubtotalIdr: 500000,
        active: true,
      },
      {
        code: "ONGKIR20",
        type: "fixed",
        value: 20000,
        maxDiscountIdr: 20000,
        minSubtotalIdr: 300000,
        active: true,
      },
    ],
  };
}

let memoryFallback: DatabaseSchema | null = null;

export function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = createInitialDb();
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
      memoryFallback = initial;
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as DatabaseSchema;
    memoryFallback = parsed;
    return parsed;
  } catch {
    if (!memoryFallback) {
      memoryFallback = createInitialDb();
    }
    return memoryFallback;
  }
}

export function writeDb(db: DatabaseSchema): void {
  memoryFallback = db;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Fallback in-memory jika filesystem read-only (mis. serverless edge)
  }
}
