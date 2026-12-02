import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDb } from "@/lib/server/db";
import { setSessionCookie } from "@/lib/server/auth";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { loginSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`auth:login:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan masuk. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Input tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());

  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
    return NextResponse.json({ error: "Email atau kata sandi salah" }, { status: 401 });
  }

  await setSessionCookie(user);

  return NextResponse.json({
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
      no_hp: user.no_hp,
    },
  });
}
