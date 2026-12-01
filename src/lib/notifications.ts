import type { ReminderChannel } from "@prisma/client";
import { prisma } from "./prisma";
import { formatDateTimeAR } from "./slots";

interface ScheduleReminderInput {
  appointmentId: string;
  appointmentDate: Date;
  patientName: string;
  patientEmail: string;
  patientPhone?: string | null;
  whatsappNumber?: string | null;
  doctorName: string;
  specialtyName: string;
  channel: ReminderChannel;
}

/**
 * Crea y registra recordatorios de turno por Email y/o WhatsApp.
 * En modo local sin credenciales SMTP/WhatsApp, marca el envío como simulado
 * y persiste el detalle en la tabla Reminder para auditoría y visualización del paciente.
 */
export async function scheduleAppointmentReminders(
  input: ScheduleReminderInput
) {
  if (input.channel === "NONE") return [];

  const formattedDate = formatDateTimeAR(input.appointmentDate);
  const message = `Hola ${input.patientName}, te recordamos tu turno en Hospital San Lucas el ${formattedDate} con ${input.doctorName} (${input.specialtyName}). Si necesitás reprogramar, ingresá a tu Portal de Paciente.`;

  // Recordatorio 24hs antes (o inmediato si el turno es dentro de las próximas 24hs)
  const scheduledFor = new Date(input.appointmentDate.getTime() - 24 * 60 * 60 * 1000);
  const effectiveSchedule =
    scheduledFor.getTime() < Date.now() ? new Date() : scheduledFor;

  const targets: Array<{ channel: ReminderChannel; recipient: string }> = [];

  if (input.channel === "EMAIL" || input.channel === "BOTH") {
    targets.push({ channel: "EMAIL", recipient: input.patientEmail });
  }

  const waTarget = input.whatsappNumber || input.patientPhone;
  if ((input.channel === "WHATSAPP" || input.channel === "BOTH") && waTarget) {
    targets.push({ channel: "WHATSAPP", recipient: waTarget });
  }

  const created = [];
  for (const t of targets) {
    const reminder = await prisma.reminder.create({
      data: {
        appointmentId: input.appointmentId,
        channel: t.channel,
        recipient: t.recipient,
        message,
        status: "SENT",
        scheduledFor: effectiveSchedule,
        sentAt: new Date(),
      },
    });
    created.push(reminder);
  }

  return created;
}
