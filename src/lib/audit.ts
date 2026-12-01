import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

interface AuditEntry {
  userId?: string | null;
  userRole?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  metadata?: Prisma.InputJsonValue;
}

/**
 * Registra eventos sensibles de acceso y modificación de datos clínicos
 * para trazabilidad y cumplimiento de buenas prácticas de privacidad médica.
 */
export async function logAccess(entry: AuditEntry): Promise<void> {
  try {
    const hdrs = await headers();
    const forwardedFor = hdrs.get("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      hdrs.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = hdrs.get("user-agent") || "unknown";

    await prisma.accessLog.create({
      data: {
        userId: entry.userId ?? null,
        userRole: entry.userRole ?? null,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId ?? null,
        ipAddress,
        userAgent: userAgent.slice(0, 250),
        metadata: entry.metadata ?? undefined,
      },
    });
  } catch (err) {
    // Nunca interrumpimos la operación principal si el log falla, pero dejamos traza en consola del servidor.
    console.error("[AuditLog] Error al registrar auditoría:", err);
  }
}
