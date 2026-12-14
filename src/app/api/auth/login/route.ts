import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { cartItems, users } from "@/db/schema";
import {
  attachAuthCookie,
  attachGuestCookie,
  resolveOrCreateIdentity,
  signAuthToken,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

export async function POST(request: NextRequest) {
  try {
    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = loginSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = getDb();

    const [found] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!found) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, found.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Bind guest cart items to this account so nothing is lost on sign in
    await db
      .update(cartItems)
      .set({ userId: found.id })
      .where(
        and(
          eq(cartItems.sessionId, identity.guestSessionId),
          isNull(cartItems.userId)
        )
      );

    const authUser = {
      id: found.id,
      email: found.email,
      name: found.name,
      isDemo: found.isDemo,
    };

    const token = await signAuthToken(authUser);
    const res = NextResponse.json({ user: authUser });
    attachAuthCookie(res, token);
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json({ error: "Could not sign in" }, { status: 500 });
  }
}
