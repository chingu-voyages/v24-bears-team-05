import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";

export const AUTH_COOKIE = "bc_auth";
export const GUEST_SID_COOKIE = "bc_guest_sid";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  isDemo: boolean;
}

export interface SessionIdentity {
  user: AuthUser | null;
  guestSessionId: string | null;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "bear-coffee-dev-fallback-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(user: AuthUser): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    isDemo: user.isDemo,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifyAuthToken(
  token: string
): Promise<{ userId: number } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) return null;
    return { userId };
  } catch {
    return null;
  }
}

export async function getSessionIdentity(): Promise<SessionIdentity> {
  const cookieStore = await cookies();
  const guestSessionId = cookieStore.get(GUEST_SID_COOKIE)?.value || null;
  const authToken = cookieStore.get(AUTH_COOKIE)?.value;

  if (!authToken) {
    return { user: null, guestSessionId };
  }

  const verified = await verifyAuthToken(authToken);
  if (!verified) {
    return { user: null, guestSessionId };
  }

  try {
    const db = getDb();
    const [row] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        isDemo: users.isDemo,
      })
      .from(users)
      .where(eq(users.id, verified.userId))
      .limit(1);

    return {
      user: row || null,
      guestSessionId,
    };
  } catch {
    return { user: null, guestSessionId };
  }
}

export async function resolveOrCreateIdentity(): Promise<{
  user: AuthUser | null;
  guestSessionId: string;
  shouldSetGuestCookie: boolean;
}> {
  const identity = await getSessionIdentity();
  if (identity.guestSessionId) {
    return {
      user: identity.user,
      guestSessionId: identity.guestSessionId,
      shouldSetGuestCookie: false,
    };
  }
  return {
    user: identity.user,
    guestSessionId: crypto.randomUUID(),
    shouldSetGuestCookie: true,
  };
}

export function attachGuestCookie(
  res: NextResponse,
  guestSessionId: string
): void {
  res.cookies.set(GUEST_SID_COOKIE, guestSessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export function attachAuthCookie(res: NextResponse, token: string): void {
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearAuthCookie(res: NextResponse): void {
  res.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
