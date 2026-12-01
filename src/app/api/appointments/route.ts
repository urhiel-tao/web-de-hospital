import { NextResponse } from "next/server";
import type { AppointmentStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAppointmentSchema } from "@/lib/validators";
import { decryptSensitive } from "@/lib/crypto";
import { scheduleAppointmentReminders } from "@/lib/notifications";
import { logAccess } from "@/lib/audit";

/**
 * GET /api/appointments
 * Lista turnos filtrados automáticamente según el rol autenticado:
 * - ADMIN: todos los turnos (soporta filtros doctorId, patientId, status, from, to, search)
 * - DOCTOR: turnos asignados a su perfil médico
 * - PATIENT: sus propios turnos con indicaciones desencriptadas y recordatorios
 */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const doctorIdFilter = searchParams.get("doctorId");
    const patientIdFilter = searchParams.get("patientId");
    const statusFilter = searchParams.get("status") as AppointmentStatus | null;
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");
    const search = searchParams.get("search")?.trim();

    let roleScope: Record<string, unknown> = {};

    if (session.role === "PATIENT") {
      const patient = await prisma.patientProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!patient) return NextResponse.json({ appointments: [] });
      roleScope = { patientId: patient.id };
    } else if (session.role === "DOCTOR") {
      const doctor = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!doctor) return NextResponse.json({ appointments: [] });
      roleScope = { doctorId: doctor.id };
    } else if (session.role === "ADMIN") {
      if (doctorIdFilter) roleScope.doctorId = doctorIdFilter;
      if (patientIdFilter) roleScope.patientId = patientIdFilter;
    }

    const dateRange: Record<string, Date> = {};
    if (fromParam) dateRange.gte = new Date(fromParam);
    if (toParam) dateRange.lte = new Date(toParam);

    const appointments = await prisma.appointment.findMany({
      where: {
        ...roleScope,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(Object.keys(dateRange).length > 0 ? { date: dateRange } : {}),
        ...(search
          ? {
              OR: [
                {
                  patient: {
                    user: {
                      firstName: { contains: search, mode: "insensitive" },
                    },
                  },
                },
                {
                  patient: {
                    user: {
                      lastName: { contains: search, mode: "insensitive" },
                    },
                  },
                },
                {
                  patient: {
                    dni: { contains: search, mode: "insensitive" },
                  },
                },
                {
                  doctor: {
                    user: {
                      lastName: { contains: search, mode: "insensitive" },
                    },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        specialty: true,
        doctor: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        patient: {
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
          },
        },
        medicalRecord: true,
        reminders: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { date: "desc" },
    });

    // Solo DOCTOR y PATIENT reciben el contenido clínico desencriptado.
    // ADMIN nunca visualiza diagnósticos ni notas clínicas privadas.
    const serialized = appointments.map((appt) => {
      const canSeeClinical = session.role === "DOCTOR" || session.role === "PATIENT";
      const mr = appt.medicalRecord;

      return {
        ...appt,
        medicalRecord: mr
          ? canSeeClinical
            ? {
                id: mr.id,
                diagnosis: decryptSensitive(mr.diagnosisEncrypted),
                indications: decryptSensitive(mr.indicationsEncrypted),
                prescription: decryptSensitive(mr.prescriptionEncrypted),
                clinicalNotes:
                  session.role === "DOCTOR"
                    ? decryptSensitive(mr.clinicalNotesEncrypted)
                    : undefined,
                followUpDate: mr.followUpDate,
                updatedAt: mr.updatedAt,
              }
            : { id: mr.id, hasRecord: true }
          : null,
      };
    });

    return NextResponse.json({ appointments: serialized });
  } catch (error) {
    console.error("[GET /api/appointments]", error);
    return NextResponse.json(
      { error: "Error al obtener los turnos." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/appointments
 * Crea un nuevo turno médico (permitido para PATIENT y ADMIN),
 * valida disponibilidad sin superposiciones y programa recordatorios.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (session.role !== "PATIENT" && session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Solo pacientes o administrativos pueden crear turnos." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createAppointmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos del turno inválidos.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { doctorId, specialtyId, date, reason, adminNotes } = parsed.data;
    const appointmentDate = new Date(date);
    if (Number.isNaN(appointmentDate.getTime())) {
      return NextResponse.json({ error: "Fecha inválida." }, { status: 400 });
    }

    // Resolver paciente según rol
    let targetPatientId = parsed.data.patientId;
    if (session.role === "PATIENT") {
      const patient = await prisma.patientProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!patient) {
        return NextResponse.json(
          { error: "Perfil de paciente no encontrado." },
          { status: 404 }
        );
      }
      targetPatientId = patient.id;
    }

    if (!targetPatientId) {
      return NextResponse.json(
        { error: "Debés seleccionar un paciente." },
        { status: 400 }
      );
    }

    // Verificar conflicto de horario con el mismo médico
    const conflict = await prisma.appointment.findFirst({
      where: {
        doctorId,
        date: appointmentDate,
        status: { notIn: ["CANCELLED"] },
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "Ese horario ya fue reservado. Por favor elegí otro turno disponible." },
        { status: 409 }
      );
    }

    const [doctor, patient, specialty] = await Promise.all([
      prisma.doctorProfile.findUnique({
        where: { id: doctorId },
        include: { user: true },
      }),
      prisma.patientProfile.findUnique({
        where: { id: targetPatientId },
        include: { user: true },
      }),
      prisma.specialty.findUnique({ where: { id: specialtyId } }),
    ]);

    if (!doctor || !patient || !specialty) {
      return NextResponse.json(
        { error: "Médico, paciente o especialidad inexistente." },
        { status: 404 }
      );
    }

    const endTime = new Date(appointmentDate.getTime() + 30 * 60000);

    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: doctor.id,
        specialtyId: specialty.id,
        date: appointmentDate,
        endTime,
        status: "CONFIRMED",
        reason: reason || null,
        adminNotes: session.role === "ADMIN" ? adminNotes || null : null,
        createdById: session.userId,
      },
      include: {
        specialty: true,
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
        patient: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
      },
    });

    // Programar recordatorios por Email / WhatsApp según preferencia del paciente
    await scheduleAppointmentReminders({
      appointmentId: appointment.id,
      appointmentDate,
      patientName: `${patient.user.firstName} ${patient.user.lastName}`,
      patientEmail: patient.user.email,
      patientPhone: patient.user.phone,
      whatsappNumber: patient.whatsappNumber,
      doctorName: `Dr/a. ${doctor.user.firstName} ${doctor.user.lastName}`,
      specialtyName: specialty.name,
      channel: patient.reminderChannel,
    });

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "CREATE_APPOINTMENT",
      resource: "Appointment",
      resourceId: appointment.id,
      metadata: { doctorId, patientId: patient.id, date: appointmentDate.toISOString() },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/appointments]", error);
    return NextResponse.json(
      { error: "No se pudo crear el turno." },
      { status: 500 }
    );
  }
}
