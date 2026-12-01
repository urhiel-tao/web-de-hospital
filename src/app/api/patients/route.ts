import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/patients?search=...
 * Disponible para ADMIN y DOCTOR para buscar pacientes por nombre, apellido, DNI u obra social.
 */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (session.role !== "ADMIN" && session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();

    const patients = await prisma.patientProfile.findMany({
      where: search
        ? {
            OR: [
              { dni: { contains: search, mode: "insensitive" } },
              { insuranceProvider: { contains: search, mode: "insensitive" } },
              { user: { firstName: { contains: search, mode: "insensitive" } } },
              { user: { lastName: { contains: search, mode: "insensitive" } } },
              { user: { email: { contains: search, mode: "insensitive" } } },
            ],
          }
        : undefined,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
        _count: {
          select: { appointments: true, medicalRecords: true },
        },
      },
      orderBy: { user: { lastName: "asc" } },
    });

    // No exponemos campos médicos encriptados en el listado masivo
    const sanitized = patients.map((p) => ({
      id: p.id,
      userId: p.userId,
      dni: p.dni,
      birthDate: p.birthDate,
      gender: p.gender,
      city: p.city,
      insuranceProvider: p.insuranceProvider,
      insurancePlan: p.insurancePlan,
      insuranceNumber: p.insuranceNumber,
      bloodType: p.bloodType,
      reminderChannel: p.reminderChannel,
      user: p.user,
      _count: p._count,
    }));

    return NextResponse.json({ patients: sanitized });
  } catch (error) {
    console.error("[GET /api/patients]", error);
    return NextResponse.json(
      { error: "Error al buscar pacientes." },
      { status: 500 }
    );
  }
}
