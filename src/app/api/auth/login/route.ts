import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import {
  verifyPassword,
  signSessionToken,
  setSessionCookie,
  getDashboardRouteForRole,
} from "@/lib/auth";
import { logAccess } from "@/lib/audit";

/**
 * POST /api/auth/login
 * Autentica un usuario (ADMIN, DOCTOR o PATIENT) y emite cookie JWT HttpOnly.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos de acceso inválidos.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        doctorProfile: { include: { specialty: true } },
        patientProfile: true,
      },
    });

    if (!user || !user.isActive) {
      await logAccess({
        action: "LOGIN_FAILED",
        resource: "Auth",
        metadata: { email, reason: "user_not_found_or_inactive" },
      });
      return NextResponse.json(
        { error: "Correo electrónico o contraseña incorrectos." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!isValid) {
      await logAccess({
        userId: user.id,
        userRole: user.role,
        action: "LOGIN_FAILED",
        resource: "Auth",
        metadata: { reason: "invalid_password" },
      });
      return NextResponse.json(
        { error: "Correo electrónico o contraseña incorrectos." },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    await setSessionCookie(token);

    await logAccess({
      userId: user.id,
      userRole: user.role,
      action: "LOGIN_SUCCESS",
      resource: "Auth",
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      redirectTo: getDashboardRouteForRole(user.role),
    });
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json(
      {
        error:
          "No se pudo conectar con el servidor de autenticación. Verificá que PostgreSQL esté activo.",
      },
      { status: 500 }
    );
  }
}
