import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { shippingRateSchema } from "@/lib/validations/schemas";

export interface ShippingOption {
  kurir: string;
  layanan: string;
  deskripsi: string;
  etd: string;
  ongkir: number;
}

function buildSandboxRates(provinsi: string, totalItems: number): ShippingOption[] {
  const p = provinsi.toLowerCase();
  const weightMultiplier = Math.max(1, Math.ceil(totalItems / 2));
  const isJabodetabek = p.includes("jakarta") || p.includes("banten") || p.includes("jawa barat");
  const isJava = isJabodetabek || p.includes("jawa") || p.includes("yogyakarta");
  const base = isJabodetabek ? 12000 : isJava ? 20000 : 34000;

  return [
    {
      kurir: "jne",
      layanan: "REG",
      deskripsi: "JNE Reguler",
      etd: isJava ? "2–3 hari" : "4–6 hari",
      ongkir: base * weightMultiplier,
    },
    {
      kurir: "jne",
      layanan: "YES",
      deskripsi: "JNE Yakin Esok Sampai",
      etd: "1 hari",
      ongkir: (base + 18000) * weightMultiplier,
    },
    {
      kurir: "jnt",
      layanan: "EZ",
      deskripsi: "J&T Express Reguler",
      etd: isJava ? "2–3 hari" : "4–5 hari",
      ongkir: (base + 1000) * weightMultiplier,
    },
    {
      kurir: "sicepat",
      layanan: "REG",
      deskripsi: "SiCepat Reguler",
      etd: isJava ? "1–2 hari" : "3–5 hari",
      ongkir: (base - 1000) * weightMultiplier,
    },
  ];
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`shipping:${ip}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Terlalu banyak permintaan cek ongkir." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = shippingRateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data alamat tidak lengkap" },
      { status: 400 }
    );
  }

  const biteshipKey = process.env.BITESHIP_API_KEY;
  if (biteshipKey) {
    try {
      const res = await fetch("https://api.biteship.com/v1/rates/couriers", {
        method: "POST",
        headers: {
          Authorization: biteshipKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin_postal_code: 12190,
          destination_postal_code: Number(parsed.data.kode_pos),
          couriers: "jne,jnt,sicepat",
          items: [
            {
              name: "Parfum VELOURA",
              weight: parsed.data.totalItems * 350,
              quantity: parsed.data.totalItems,
              value: 900000,
            },
          ],
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          pricing?: Array<{
            courier_code: string;
            courier_service_code: string;
            courier_name: string;
            duration: string;
            price: number;
          }>;
        };
        if (json.pricing && json.pricing.length > 0) {
          const rates: ShippingOption[] = json.pricing.slice(0, 6).map((r) => ({
            kurir: r.courier_code,
            layanan: r.courier_service_code,
            deskripsi: `${r.courier_name} ${r.courier_service_code}`,
            etd: r.duration,
            ongkir: r.price,
          }));
          return NextResponse.json({ rates, source: "biteship" });
        }
      }
    } catch {
      // Fallback ke tarif sandbox
    }
  }

  const rates = buildSandboxRates(parsed.data.provinsi, parsed.data.totalItems);
  return NextResponse.json({ rates, source: "sandbox" });
}
