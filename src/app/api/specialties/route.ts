import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FALLBACK_SPECIALTIES } from "@/lib/static-data";

/**
 * GET /api/specialties
 * Lista todas las especialidades médicas con la cantidad de profesionales asociados.
 */
export async function GET() {
  try {
    const specialties = await prisma.specialty.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { doctors: true } },
      },
    });
    return NextResponse.json({ specialties });
  } catch (error) {
    console.error("[GET /api/specialties]", error);
    return NextResponse.json({ specialties: FALLBACK_SPECIALTIES, fallback: true });
  }
}
