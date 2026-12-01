import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateAppointmentSchema } from "@/lib/validators";
import { scheduleAppointmentReminders } from "@/lib/notifications";
import { logAccess } from "@/lib/audit";

/**
 * PATCH /api/appointments/[id]
 * Permite reprogramar, cancelar o actualizar el estado de un turno (COMPLETED, NO_SHOW, etc.)
 * aplicando controles estrictos de autorización por rol.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateAppointmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parámetros inválidos.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
        specialty: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Turno no encontrado." }, { status: 404 });
    }

    // Verificar pertenencia
    if (session.role === "PATIENT" && existing.patient.userId !== session.userId) {
      return NextResponse.json({ error: "No tenés permisos sobre este turno." }, { status: 403 });
    }

    if (session.role === "DOCTOR" && existing.doctor.userId !== session.userId) {
      return NextResponse.json({ error: "Este turno pertenece a otro profesional." }, { status: 403 });
    }

    const { action, date, status, cancellationReason, adminNotes } = parsed.data;

    if (action === "CANCEL") {
      const updated = await prisma.appointment.update({
        where: { id },
        data: {
          status: "CANCELLED",
          cancellationReason: cancellationReason || "Cancelado por el usuario",
        },
      });

      await logAccess({
        userId: session.userId,
        userRole: session.role,
        action: "CANCEL_APPOINTMENT",
        resource: "Appointment",
        resourceId: id,
      });

      return NextResponse.json({ appointment: updated });
    }

    if (action === "RESCHEDULE") {
      if (session.role === "DOCTOR") {
        return NextResponse.json(
          { error: "Solo administrativos o el paciente pueden reprogramar turnos." },
          { status: 403 }
        );
      }
      if (!date) {
        return NextResponse.json(
          { error: "Debés seleccionar una nueva fecha y horario." },
          { status: 400 }
        );
      }
      const newDate = new Date(date);
      if (Number.isNaN(newDate.getTime())) {
        return NextResponse.json({ error: "Fecha inválida." }, { status: 400 });
      }

      const conflict = await prisma.appointment.findFirst({
        where: {
          id: { not: id },
          doctorId: existing.doctorId,
          date: newDate,
          status: { notIn: ["CANCELLED"] },
        },
      });

      if (conflict) {
        return NextResponse.json(
          { error: "El horario seleccionado ya está ocupado." },
          { status: 409 }
        );
      }

      const updated = await prisma.appointment.update({
        where: { id },
        data: {
          date: newDate,
          endTime: new Date(newDate.getTime() + 30 * 60000),
          status: "CONFIRMED",
          adminNotes: session.role === "ADMIN" ? (adminNotes ?? existing.adminNotes) : existing.adminNotes,
        },
      });

      await scheduleAppointmentReminders({
        appointmentId: updated.id,
        appointmentDate: newDate,
        patientName: `${existing.patient.user.firstName} ${existing.patient.user.lastName}`,
        patientEmail: existing.patient.user.email,
        patientPhone: existing.patient.user.phone,
        whatsappNumber: existing.patient.whatsappNumber,
        doctorName: `Dr/a. ${existing.doctor.user.firstName} ${existing.doctor.user.lastName}`,
        specialtyName: existing.specialty.name,
        channel: existing.patient.reminderChannel,
      });

      await logAccess({
        userId: session.userId,
        userRole: session.role,
        action: "RESCHEDULE_APPOINTMENT",
        resource: "Appointment",
        resourceId: id,
        metadata: { newDate: newDate.toISOString() },
      });

      return NextResponse.json({ appointment: updated });
    }

    if (action === "STATUS") {
      if (session.role === "PATIENT") {
        return NextResponse.json(
          { error: "No podés modificar el estado clínico del turno." },
          { status: 403 }
        );
      }
      if (!status) {
        return NextResponse.json({ error: "Estado requerido." }, { status: 400 });
      }

      const updated = await prisma.appointment.update({
        where: { id },
        data: {
          status,
          adminNotes: session.role === "ADMIN" && adminNotes !== undefined ? adminNotes : existing.adminNotes,
        },
      });

      await logAccess({
        userId: session.userId,
        userRole: session.role,
        action: "UPDATE_APPOINTMENT_STATUS",
        resource: "Appointment",
        resourceId: id,
        metadata: { status },
      });

      return NextResponse.json({ appointment: updated });
    }

    return NextResponse.json({ error: "Acción no soportada." }, { status: 400 });
  } catch (error) {
    console.error("[PATCH /api/appointments/[id]]", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el turno." },
      { status: 500 }
    );
  }
}
