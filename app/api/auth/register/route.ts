import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDb, writeDb, type UserRecord } from "@/lib/server/db";
import { setSessionCookie } from "@/lib/server/auth";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { registerSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`auth:register:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Terlalu banyak permintaan pendaftaran." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Input tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  const exists = db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (exists) {
    return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
  }

  const password_hash = await bcrypt.hash(parsed.data.password, 10);
  const newUser: UserRecord = {
    id: `usr_${crypto.randomUUID().slice(0, 8)}`,
    nama: parsed.data.nama,
    email: parsed.data.email.toLowerCase(),
    no_hp: parsed.data.no_hp,
    password_hash,
    role: "customer",
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);
  await setSessionCookie(newUser);

  return NextResponse.json(
    {
      user: {
        id: newUser.id,
        nama: newUser.nama,
        email: newUser.email,
        role: newUser.role,
        no_hp: newUser.no_hp,
      },
    },
    { status: 201 }
  );
}
