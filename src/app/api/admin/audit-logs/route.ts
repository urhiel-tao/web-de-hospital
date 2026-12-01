import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/admin/audit-logs
 * Solo ADMIN: devuelve el registro reciente de auditoría y accesos a datos sensibles.
 */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Solo personal administrativo." }, { status: 403 });
  }

  try {
    const logs = await prisma.accessLog.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("[GET /api/admin/audit-logs]", error);
    return NextResponse.json(
      { error: "No se pudieron cargar los logs de auditoría." },
      { status: 500 }
    );
  }
}
