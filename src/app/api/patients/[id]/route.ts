import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSensitive } from "@/lib/crypto";
import { logAccess } from "@/lib/audit";

/**
 * GET /api/patients/[id]
 * - DOCTOR: accede a la ficha clínica completa (antecedentes, alergias, evoluciones desencriptadas).
 * - ADMIN: accede a datos filiatorios e historial de turnos (sin texto clínico privado).
 * Cada consulta se registra automáticamente en AccessLog.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (session.role !== "ADMIN" && session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        appointments: {
          include: {
            specialty: true,
            doctor: {
              include: { user: { select: { firstName: true, lastName: true } } },
            },
          },
          orderBy: { date: "desc" },
          take: 25,
        },
        medicalRecords: {
          include: {
            appointment: { select: { date: true, reason: true } },
            doctor: {
              include: {
                specialty: { select: { name: true } },
                user: { select: { firstName: true, lastName: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Paciente no encontrado." }, { status: 404 });
    }

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action:
        session.role === "DOCTOR"
          ? "VIEW_PATIENT_CLINICAL_FILE"
          : "VIEW_PATIENT_ADMIN_FILE",
      resource: "PatientProfile",
      resourceId: patient.id,
    });

    const isDoctor = session.role === "DOCTOR";

    return NextResponse.json({
      patient: {
        id: patient.id,
        dni: patient.dni,
        birthDate: patient.birthDate,
        gender: patient.gender,
        address: patient.address,
        city: patient.city,
        insuranceProvider: patient.insuranceProvider,
        insurancePlan: patient.insurancePlan,
        insuranceNumber: patient.insuranceNumber,
        bloodType: patient.bloodType,
        emergencyContactName: patient.emergencyContactName,
        emergencyContactPhone: patient.emergencyContactPhone,
        reminderChannel: patient.reminderChannel,
        whatsappNumber: patient.whatsappNumber,
        user: patient.user,
        allergies: isDoctor ? decryptSensitive(patient.allergiesEncrypted) : null,
        medicalHistory: isDoctor
          ? decryptSensitive(patient.medicalHistoryEncrypted)
          : null,
        appointments: patient.appointments,
        medicalRecords: isDoctor
          ? patient.medicalRecords.map((r) => ({
              id: r.id,
              appointmentId: r.appointmentId,
              appointmentDate: r.appointment.date,
              reason: r.appointment.reason,
              doctorName: `Dr/a. ${r.doctor.user.firstName} ${r.doctor.user.lastName}`,
              specialtyName: r.doctor.specialty.name,
              diagnosis: decryptSensitive(r.diagnosisEncrypted),
              indications: decryptSensitive(r.indicationsEncrypted),
              prescription: decryptSensitive(r.prescriptionEncrypted),
              clinicalNotes: decryptSensitive(r.clinicalNotesEncrypted),
              followUpDate: r.followUpDate,
              createdAt: r.createdAt,
            }))
          : [],
      },
    });
  } catch (error) {
    console.error("[GET /api/patients/[id]]", error);
    return NextResponse.json(
      { error: "Error al cargar la ficha del paciente." },
      { status: 500 }
    );
  }
}
