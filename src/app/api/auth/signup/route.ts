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

const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(100),
});

export async function POST(request: NextRequest) {
  try {
    const identity = await resolveOrCreateIdentity();
    const json = await request.json();
    const parsed = signupSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = getDb();

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in instead." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const [created] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        name: parsed.data.name,
        isDemo: false,
      })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        isDemo: users.isDemo,
      });

    // Bind any existing guest cart items to the newly created user account
    await db
      .update(cartItems)
      .set({ userId: created.id })
      .where(
        and(
          eq(cartItems.sessionId, identity.guestSessionId),
          isNull(cartItems.userId)
        )
      );

    const token = await signAuthToken(created);
    const res = NextResponse.json({ user: created }, { status: 201 });
    attachAuthCookie(res, token);
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("POST /api/auth/signup error:", err);
    return NextResponse.json(
      { error: "Could not create account" },
      { status: 500 }
    );
  }
}
