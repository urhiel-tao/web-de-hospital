import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  getDashboardRouteForRole,
} from "./lib/jwt";

/**
 * Middleware Edge de protección de rutas según rol (ADMIN, DOCTOR, PATIENT).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/panel")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySessionToken(token);
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/panel" || pathname === "/panel/") {
    return NextResponse.redirect(
      new URL(getDashboardRouteForRole(session.role), request.url)
    );
  }

  if (pathname.startsWith("/panel/admin") && session.role !== "ADMIN") {
    return NextResponse.redirect(
      new URL(getDashboardRouteForRole(session.role), request.url)
    );
  }

  if (pathname.startsWith("/panel/doctor") && session.role !== "DOCTOR") {
    return NextResponse.redirect(
      new URL(getDashboardRouteForRole(session.role), request.url)
    );
  }

  if (pathname.startsWith("/panel/paciente") && session.role !== "PATIENT") {
    return NextResponse.redirect(
      new URL(getDashboardRouteForRole(session.role), request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*"],
};
