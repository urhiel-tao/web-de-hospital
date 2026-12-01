import { NextResponse } from "next/server";
import type { ReminderChannel } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scheduleAppointmentReminders } from "@/lib/notifications";

/**
 * POST /api/reminders
 * Permite reenviar o disparar manualmente un recordatorio por Email o WhatsApp
 * para un turno confirmado.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const appointmentId = String(body.appointmentId || "");
    const channel = (body.channel as ReminderChannel) || "BOTH";

    if (!appointmentId) {
      return NextResponse.json({ error: "appointmentId requerido." }, { status: 400 });
    }

    const appt = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
        specialty: true,
      },
    });

    if (!appt) {
      return NextResponse.json({ error: "Turno no encontrado." }, { status: 404 });
    }

    if (session.role === "PATIENT" && appt.patient.userId !== session.userId) {
      return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
    }

    const reminders = await scheduleAppointmentReminders({
      appointmentId: appt.id,
      appointmentDate: appt.date,
      patientName: `${appt.patient.user.firstName} ${appt.patient.user.lastName}`,
      patientEmail: appt.patient.user.email,
      patientPhone: appt.patient.user.phone,
      whatsappNumber: appt.patient.whatsappNumber,
      doctorName: `Dr/a. ${appt.doctor.user.firstName} ${appt.doctor.user.lastName}`,
      specialtyName: appt.specialty.name,
      channel,
    });

    return NextResponse.json({
      ok: true,
      reminders,
      message: "Recordatorio enviado y registrado correctamente.",
    });
  } catch (error) {
    console.error("[POST /api/reminders]", error);
    return NextResponse.json(
      { error: "No se pudo enviar el recordatorio." },
      { status: 500 }
    );
  }
}
