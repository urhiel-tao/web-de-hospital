import { NextResponse } from "next/server";
import { getSession, getDashboardRouteForRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/auth/me
 * Devuelve la sesión activa y el perfil resumido del usuario autenticado.
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        doctorProfile: {
          select: {
            id: true,
            licenseNumber: true,
            officeRoom: true,
            specialty: { select: { id: true, name: true } },
          },
        },
        patientProfile: {
          select: {
            id: true,
            dni: true,
            insuranceProvider: true,
            reminderChannel: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({
      user,
      dashboardUrl: getDashboardRouteForRole(user.role),
    });
  } catch {
    return NextResponse.json({
      user: session,
      dashboardUrl: getDashboardRouteForRole(session.role),
    });
  }
}
