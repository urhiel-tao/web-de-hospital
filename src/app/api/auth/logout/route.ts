import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { logAccess } from "@/lib/audit";

/**
 * POST /api/auth/logout
 * Cierra la sesión actual eliminando la cookie HttpOnly.
 */
export async function POST() {
  const session = await getSession();
  if (session) {
    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "LOGOUT",
      resource: "Auth",
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
