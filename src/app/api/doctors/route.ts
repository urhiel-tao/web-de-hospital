import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/doctors
 * Lista el directorio de médicos con su especialidad y horarios semanales.
 * Soporta filtros opcionales: ?specialtyId=...&search=...
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const specialtyId = searchParams.get("specialtyId");
    const search = searchParams.get("search")?.trim();

    const doctors = await prisma.doctorProfile.findMany({
      where: {
        ...(specialtyId ? { specialtyId } : {}),
        ...(search
          ? {
              OR: [
                {
                  user: {
                    firstName: { contains: search, mode: "insensitive" },
                  },
                },
                {
                  user: {
                    lastName: { contains: search, mode: "insensitive" },
                  },
                },
                {
                  specialty: {
                    name: { contains: search, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            avatarUrl: true,
          },
        },
        specialty: true,
        schedules: {
          where: { isActive: true },
          orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        },
      },
      orderBy: { user: { lastName: "asc" } },
    });

    return NextResponse.json({ doctors });
  } catch (error) {
    console.error("[GET /api/doctors]", error);
    return NextResponse.json(
      { error: "No se pudo obtener el directorio de médicos.", doctors: [] },
      { status: 500 }
    );
  }
}
