import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDb, writeDb } from "@/lib/server/db";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { resetPasswordSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`auth:reset:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan reset kata sandi." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Input tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());

  if (user) {
    user.password_hash = await bcrypt.hash(parsed.data.newPassword, 10);
    writeDb(db);
  }

  return NextResponse.json({
    ok: true,
    message: "Jika email terdaftar, kata sandi telah diperbarui. Silakan masuk kembali.",
  });
}
