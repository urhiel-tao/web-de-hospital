import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { medicalRecordSchema } from "@/lib/validators";
import { encryptSensitive, decryptSensitive } from "@/lib/crypto";
import { logAccess } from "@/lib/audit";

/**
 * GET /api/medical-records
 * Devuelve el historial clínico desencriptado:
 * - PATIENT: sus propias consultas (diagnóstico, indicaciones, recetas).
 * - DOCTOR: historial completo de un paciente específico (?patientId=...).
 * - ADMIN: bloqueado por política de confidencialidad médica.
 */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (session.role === "ADMIN") {
    return NextResponse.json(
      { error: "El personal administrativo no puede acceder al contenido clínico privado." },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    let patientId = searchParams.get("patientId");

    if (session.role === "PATIENT") {
      const patient = await prisma.patientProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!patient) return NextResponse.json({ records: [] });
      patientId = patient.id;
    }

    if (!patientId) {
      return NextResponse.json(
        { error: "Indicá el patientId a consultar." },
        { status: 400 }
      );
    }

    const records = await prisma.medicalRecord.findMany({
      where: { patientId },
      include: {
        appointment: {
          select: { id: true, date: true, reason: true, status: true },
        },
        doctor: {
          include: {
            specialty: { select: { name: true } },
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "VIEW_MEDICAL_RECORDS",
      resource: "PatientProfile",
      resourceId: patientId,
      metadata: { recordCount: records.length },
    });

    const decrypted = records.map((r) => ({
      id: r.id,
      appointmentId: r.appointmentId,
      appointmentDate: r.appointment.date,
      reason: r.appointment.reason,
      doctorName: `Dr/a. ${r.doctor.user.firstName} ${r.doctor.user.lastName}`,
      doctorLicense: r.doctor.licenseNumber,
      specialtyName: r.doctor.specialty.name,
      diagnosis: decryptSensitive(r.diagnosisEncrypted),
      indications: decryptSensitive(r.indicationsEncrypted),
      prescription: decryptSensitive(r.prescriptionEncrypted),
      clinicalNotes:
        session.role === "DOCTOR"
          ? decryptSensitive(r.clinicalNotesEncrypted)
          : undefined,
      followUpDate: r.followUpDate,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    return NextResponse.json({ records: decrypted });
  } catch (error) {
    console.error("[GET /api/medical-records]", error);
    return NextResponse.json(
      { error: "Error al obtener el historial clínico." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/medical-records
 * Solo DOCTOR: carga o actualiza diagnóstico, indicaciones y receta encriptados con AES-256-GCM.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }
  if (session.role !== "DOCTOR") {
    return NextResponse.json(
      { error: "Solo los médicos pueden registrar evoluciones clínicas." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = medicalRecordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Revisá los campos clínicos obligatorios.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: session.userId },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Perfil médico no encontrado." }, { status: 404 });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: parsed.data.appointmentId },
    });
    if (!appointment || appointment.doctorId !== doctor.id) {
      return NextResponse.json(
        { error: "El turno no existe o no pertenece a tu agenda." },
        { status: 403 }
      );
    }

    const data = {
      diagnosisEncrypted: encryptSensitive(parsed.data.diagnosis)!,
      indicationsEncrypted: encryptSensitive(parsed.data.indications)!,
      prescriptionEncrypted: encryptSensitive(parsed.data.prescription),
      clinicalNotesEncrypted: encryptSensitive(parsed.data.clinicalNotes),
      followUpDate: parsed.data.followUpDate
        ? new Date(parsed.data.followUpDate)
        : null,
    };

    const record = await prisma.medicalRecord.upsert({
      where: { appointmentId: appointment.id },
      update: data,
      create: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: doctor.id,
        ...data,
      },
    });

    if (parsed.data.markAsCompleted !== false) {
      await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: "COMPLETED" },
      });
    }

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "UPSERT_MEDICAL_RECORD",
      resource: "MedicalRecord",
      resourceId: record.id,
      metadata: { appointmentId: appointment.id, patientId: appointment.patientId },
    });

    return NextResponse.json(
      {
        record: {
          id: record.id,
          appointmentId: record.appointmentId,
          diagnosis: parsed.data.diagnosis,
          indications: parsed.data.indications,
          prescription: parsed.data.prescription || "",
          clinicalNotes: parsed.data.clinicalNotes || "",
          followUpDate: record.followUpDate,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/medical-records]", error);
    return NextResponse.json(
      { error: "No se pudo guardar la evolución clínica." },
      { status: 500 }
    );
  }
}
