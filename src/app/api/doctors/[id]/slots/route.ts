import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAvailableSlots } from "@/lib/slots";

/**
 * GET /api/doctors/[id]/slots?date=YYYY-MM-DD
 * Calcula los horarios disponibles reales del médico para la fecha indicada,
 * cruzando su agenda semanal configurada contra los turnos ya reservados.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: doctorId } = await context.params;
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");

    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return NextResponse.json(
        { error: "Debés indicar una fecha válida en formato YYYY-MM-DD." },
        { status: 400 }
      );
    }

    const [year, month, day] = dateStr.split("-").map(Number);
    const startOfDay = new Date(year, month - 1, day, 0, 0, 0, 0);
    const endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);
    const dayOfWeek = startOfDay.getDay();

    const [schedules, existingAppointments] = await Promise.all([
      prisma.doctorSchedule.findMany({
        where: {
          doctorId,
          dayOfWeek,
          isActive: true,
        },
        orderBy: { startTime: "asc" },
      }),
      prisma.appointment.findMany({
        where: {
          doctorId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
          status: {
            notIn: ["CANCELLED"],
          },
        },
        select: { date: true },
      }),
    ]);

    const slots = generateAvailableSlots(
      dateStr,
      schedules,
      existingAppointments.map((a) => a.date.toISOString())
    );

    return NextResponse.json({ date: dateStr, dayOfWeek, slots });
  } catch (error) {
    console.error("[GET /api/doctors/[id]/slots]", error);
    return NextResponse.json(
      { error: "Error al calcular horarios disponibles." },
      { status: 500 }
    );
  }
}
