import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateDoctorSchedulesSchema } from "@/lib/validators";
import { logAccess } from "@/lib/audit";

/**
 * GET /api/doctor/schedules
 * Devuelve las franjas horarias del doctor autenticado (o de ?doctorId=... si es ADMIN).
 */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "DOCTOR" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let doctorId = searchParams.get("doctorId");

    if (session.role === "DOCTOR") {
      const doctor = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!doctor) {
        return NextResponse.json({ error: "Perfil médico no encontrado." }, { status: 404 });
      }
      doctorId = doctor.id;
    }

    if (!doctorId) {
      return NextResponse.json({ error: "Indicá un doctorId." }, { status: 400 });
    }

    const schedules = await prisma.doctorSchedule.findMany({
      where: { doctorId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ doctorId, schedules });
  } catch (error) {
    console.error("[GET /api/doctor/schedules]", error);
    return NextResponse.json({ error: "Error al obtener horarios." }, { status: 500 });
  }
}

/**
 * PUT /api/doctor/schedules
 * Reemplaza las franjas semanales de atención de un médico.
 */
export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "DOCTOR" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateDoctorSchedulesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Formato de horarios inválido.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    let targetDoctorId = parsed.data.doctorId;
    if (session.role === "DOCTOR") {
      const doctor = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
      });
      if (!doctor) {
        return NextResponse.json({ error: "Perfil médico no encontrado." }, { status: 404 });
      }
      targetDoctorId = doctor.id;
    }

    if (!targetDoctorId) {
      return NextResponse.json({ error: "Doctor no especificado." }, { status: 400 });
    }

    // Validar que startTime < endTime
    for (const s of parsed.data.schedules) {
      if (s.startTime >= s.endTime) {
        return NextResponse.json(
          { error: `El horario de inicio (${s.startTime}) debe ser anterior al fin (${s.endTime}).` },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.doctorSchedule.deleteMany({ where: { doctorId: targetDoctorId } });
      if (parsed.data.schedules.length > 0) {
        await tx.doctorSchedule.createMany({
          data: parsed.data.schedules.map((s) => ({
            doctorId: targetDoctorId!,
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
            slotMinutes: s.slotMinutes,
            isActive: s.isActive,
          })),
        });
      }
    });

    const schedules = await prisma.doctorSchedule.findMany({
      where: { doctorId: targetDoctorId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    await logAccess({
      userId: session.userId,
      userRole: session.role,
      action: "UPDATE_DOCTOR_SCHEDULES",
      resource: "DoctorProfile",
      resourceId: targetDoctorId,
      metadata: { count: schedules.length },
    });

    return NextResponse.json({ schedules, message: "Agenda horaria guardada." });
  } catch (error) {
    console.error("[PUT /api/doctor/schedules]", error);
    return NextResponse.json(
      { error: "No se pudieron guardar los horarios." },
      { status: 500 }
    );
  }
}
