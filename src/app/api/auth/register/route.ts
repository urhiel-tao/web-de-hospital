import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerPatientSchema } from "@/lib/validators";
import {
  hashPassword,
  signSessionToken,
  setSessionCookie,
  getDashboardRouteForRole,
} from "@/lib/auth";
import { logAccess } from "@/lib/audit";

/**
 * POST /api/auth/register
 * Registra una nueva cuenta de paciente con su perfil y obra social.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerPatientSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Revisá los campos del formulario.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.toLowerCase();

    const [existingEmail, existingDni] = await Promise.all([
      prisma.user.findUnique({ where: { email } }),
      prisma.patientProfile.findUnique({ where: { dni: data.dni } }),
    ]);

    if (existingEmail) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese correo electrónico." },
        { status: 409 }
      );
    }

    if (existingDni) {
      return NextResponse.json(
        { error: "Ya existe un paciente registrado con ese número de DNI." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: Role.PATIENT,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        patientProfile: {
          create: {
            dni: data.dni,
            insuranceProvider: data.insuranceProvider || "Particular",
            insurancePlan: data.insurancePlan || null,
            insuranceNumber: data.insuranceNumber || null,
            reminderChannel: data.reminderChannel,
            whatsappNumber: data.phone,
          },
        },
      },
      include: { patientProfile: true },
    });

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
      action: "REGISTER_PATIENT",
      resource: "PatientProfile",
      resourceId: user.patientProfile?.id,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        redirectTo: getDashboardRouteForRole(user.role),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/auth/register]", error);
    return NextResponse.json(
      { error: "Error al registrar la cuenta. Verificá la conexión con PostgreSQL." },
      { status: 500 }
    );
  }
}
