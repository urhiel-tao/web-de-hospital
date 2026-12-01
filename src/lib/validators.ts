import { z } from "zod";

/**
 * Esquemas de validación Zod compartidos entre frontend y backend
 * para garantizar integridad de datos y mensajes claros en español.
 */

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Ingresá un correo electrónico válido."),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres."),
});

export const registerPatientSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(60),
  lastName: z
    .string()
    .trim()
    .min(2, "El apellido debe tener al menos 2 caracteres.")
    .max(60),
  email: z.string().trim().email("Ingresá un correo electrónico válido."),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Debe incluir al menos una mayúscula, una minúscula y un número."
    ),
  dni: z
    .string()
    .trim()
    .regex(/^\d{7,9}$/, "El DNI debe contener entre 7 y 9 dígitos sin puntos."),
  phone: z
    .string()
    .trim()
    .min(8, "Ingresá un teléfono de contacto válido.")
    .max(25),
  insuranceProvider: z.string().trim().max(80).optional().or(z.literal("")),
  insurancePlan: z.string().trim().max(60).optional().or(z.literal("")),
  insuranceNumber: z.string().trim().max(50).optional().or(z.literal("")),
  reminderChannel: z.enum(["EMAIL", "WHATSAPP", "BOTH", "NONE"]).default("BOTH"),
});

export const updatePatientProfileSchema = z.object({
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(8).max(25).optional().or(z.literal("")),
  birthDate: z.string().optional().or(z.literal("")),
  gender: z.string().trim().max(30).optional().or(z.literal("")),
  address: z.string().trim().max(150).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  insuranceProvider: z.string().trim().max(80).optional().or(z.literal("")),
  insurancePlan: z.string().trim().max(60).optional().or(z.literal("")),
  insuranceNumber: z.string().trim().max(50).optional().or(z.literal("")),
  bloodType: z.string().trim().max(10).optional().or(z.literal("")),
  allergies: z.string().trim().max(1000).optional().or(z.literal("")),
  medicalHistory: z.string().trim().max(2000).optional().or(z.literal("")),
  emergencyContactName: z.string().trim().max(80).optional().or(z.literal("")),
  emergencyContactPhone: z.string().trim().max(25).optional().or(z.literal("")),
  reminderChannel: z.enum(["EMAIL", "WHATSAPP", "BOTH", "NONE"]),
  whatsappNumber: z.string().trim().max(25).optional().or(z.literal("")),
});

export const createAppointmentSchema = z.object({
  doctorId: z.string().min(1, "Seleccioná un médico."),
  specialtyId: z.string().min(1, "Seleccioná una especialidad."),
  patientId: z.string().optional(), // Requerido cuando crea un ADMIN
  date: z.string().min(1, "Seleccioná fecha y horario."), // ISO string
  reason: z.string().trim().max(500).optional().or(z.literal("")),
  adminNotes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const updateAppointmentSchema = z.object({
  action: z.enum(["RESCHEDULE", "CANCEL", "STATUS"]),
  date: z.string().optional(),
  status: z
    .enum(["SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"])
    .optional(),
  cancellationReason: z.string().trim().max(300).optional(),
  adminNotes: z.string().trim().max(500).optional(),
});

export const medicalRecordSchema = z.object({
  appointmentId: z.string().min(1, "Turno requerido."),
  diagnosis: z
    .string()
    .trim()
    .min(3, "Ingresá el diagnóstico clínico.")
    .max(2000),
  indications: z
    .string()
    .trim()
    .min(3, "Ingresá las indicaciones para el paciente.")
    .max(3000),
  prescription: z.string().trim().max(3000).optional().or(z.literal("")),
  clinicalNotes: z.string().trim().max(3000).optional().or(z.literal("")),
  followUpDate: z.string().optional().or(z.literal("")),
  markAsCompleted: z.boolean().optional(),
});

export const doctorScheduleItemSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:mm"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:mm"),
  slotMinutes: z.number().int().min(15).max(120).default(30),
  isActive: z.boolean().default(true),
});

export const updateDoctorSchedulesSchema = z.object({
  doctorId: z.string().optional(), // Solo ADMIN puede editar agenda de otro médico
  schedules: z.array(doctorScheduleItemSchema),
});

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(3, "Ingresá tu nombre completo.").max(100),
  email: z.string().trim().email("Ingresá un correo electrónico válido."),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Indicá el asunto de tu consulta.").max(120),
  message: z
    .string()
    .trim()
    .min(10, "El mensaje debe tener al menos 10 caracteres.")
    .max(2000),
});
