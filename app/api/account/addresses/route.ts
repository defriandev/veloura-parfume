import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { readDb, writeDb, type AddressRecord } from "@/lib/server/db";
import { addressSchema } from "@/lib/validations/schemas";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Alamat tidak valid" },
      { status: 400 }
    );
  }

  const db = readDb();
  const hasExisting = db.addresses.some((a) => a.user_id === user.id);
  const newAddr: AddressRecord = {
    id: `addr_${crypto.randomUUID().slice(0, 8)}`,
    user_id: user.id,
    ...parsed.data,
    is_default: !hasExisting,
  };

  db.addresses.push(newAddr);
  writeDb(db);

  return NextResponse.json({ address: newAddr }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID alamat diperlukan" }, { status: 400 });
  }

  const db = readDb();
  db.addresses = db.addresses.filter((a) => !(a.id === id && a.user_id === user.id));
  writeDb(db);

  return NextResponse.json({ ok: true });
}
