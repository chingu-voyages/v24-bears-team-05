import { NextResponse } from "next/server";
import {
  attachGuestCookie,
  resolveOrCreateIdentity,
} from "@/lib/auth";
import { DEMO_GUEST_EMAIL, DEMO_GUEST_NAME } from "@/lib/coffee-constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const identity = await resolveOrCreateIdentity();
    const res = NextResponse.json({
      authenticated: Boolean(identity.user),
      user: identity.user,
      guest: {
        sessionId: identity.guestSessionId,
        name: DEMO_GUEST_NAME,
        email: DEMO_GUEST_EMAIL,
      },
    });
    if (identity.shouldSetGuestCookie) {
      attachGuestCookie(res, identity.guestSessionId);
    }
    return res;
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { error: "Failed to load session" },
      { status: 500 }
    );
  }
}
