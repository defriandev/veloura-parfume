import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { readDb, type UserRecord } from "./db";

const SESSION_COOKIE = "veloura_session";
const CART_COOKIE = "veloura_cart_sid";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "veloura-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  nama: string;
  role: "customer" | "admin";
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    nama: payload.nama,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      nama: typeof payload.nama === "string" ? payload.nama : "",
      role: payload.role === "admin" ? "admin" : "customer",
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<UserRecord | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const db = readDb();
  return db.users.find((u) => u.id === payload.sub) || null;
}

export async function setSessionCookie(user: UserRecord): Promise<void> {
  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    nama: user.nama,
    role: user.role,
  });
  const useSecureCookie = process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false;

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookie,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getOrCreateCartSessionId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing) return existing;

  const useSecureCookie = process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false;

  const created = `sid_${crypto.randomUUID()}`;
  store.set(CART_COOKIE, created, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookie,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return created;
}
