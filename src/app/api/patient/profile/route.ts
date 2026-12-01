import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updatePatientProfileSchema } from "@/lib/validators";
import { encryptSensitive, decryptSensitive } from "@/lib/crypto";
import { logAccess } from "@/lib/audit";

/**
 * GET /api/patient/profile
 * Devuelve el perfil completo del paciente autenticado (desencriptando sus propios datos médicos).
 */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return NextResponse.json({ error: "Acceso solo para pacientes." }, { status: 403 });
  }

  try {
    const profile = await prisma.patientProfile.findUnique({
      where: { userId: session.userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Perfil no encontrado." }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        id: profile.id,
        firstName: profile.user.firstName,
        lastName: profile.user.lastName,
        email: profile.user.email,
        phone: profile.user.phone || "",
        dni: profile.dni,
        birthDate: profile.birthDate
          ? profile.birthDate.toISOString().split("T")[0]
          : "",
        gender: profile.gender || "",
        address: profile.address || "",
        city: profile.city || "",
        insuranceProvider: profile.insuranceProvider || "Particular",
        insurancePlan: profile.insurancePlan || "",
        insuranceNumber: profile.insuranceNumber || "",
        bloodType: profile.bloodType || "",
        allergies: decryptSensitive(profile.allergiesEncrypted),
        medicalHistory: decryptSensitive(profile.medicalHistoryEncrypted),
        emergencyContactName: profile.emergencyContactName || "",
        emergencyContactPhone: profile.emergencyContactPhone || "",
        reminderChannel: profile.reminderChannel,
        whatsappNumber: profile.whatsappNumber || "",
      },
    });
  } catch (error) {
    console.error("[GET /api/patient/profile]", error);
    return NextResponse.json({ error: "Error al cargar el perfil." }, { status: 500 });
  }
}

/**
 * PATCH /api/patient/profile
 * Actualiza datos personales, obra social, preferencias de recordatorios y antecedentes encriptados.
 */
export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return NextResponse.json({ error: "Acceso solo para pacientes." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updatePatientProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Revisá los datos ingresados.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;

    await prisma.user.update({
      where: { id: session.userId },
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        phone: d.phone || null,
      },
    });

    const updated = await prisma.patientProfile.update({
      where: { userId: session.userId },
      data: {
        birthDate: d.birthDate ? new Date(`${d.birthDate}T00:00:00Z`) : null,
        gender: d.gender || null,
        address: d.address || null,
        city: d.city || null,
        insuranceProvider: d.insuranceProvider || "Particular",
        insurancePlan: d.insurancePlan || null,
        insuranceNumber: d.insuranceNumber || null,
        bloodType: d.bloodType || null,
        allergiesEncrypted: encryptSensitive(d.allergies),
        medicalHistoryEncrypted: encryptSensitive(d.medicalHistory),
        emergencyContactName: d.emergencyContactName || null,
        emergencyContactPhone: d.emergencyContactPhone || null,
        reminderChannel: d.reminderChannel,
        whatsappNumber: d.whatsappNumber || d.phone || null,
      },
    });

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "UPDATE_PATIENT_PROFILE",
      resource: "PatientProfile",
      resourceId: updated.id,
    });

    return NextResponse.json({ ok: true, message: "Perfil actualizado correctamente." });
  } catch (error) {
    console.error("[PATCH /api/patient/profile]", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el perfil." },
      { status: 500 }
    );
  }
}
