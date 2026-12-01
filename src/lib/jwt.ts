import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "hsl_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 días

export type UserRole = "ADMIN" | "DOCTOR" | "PATIENT";

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "hospital-san-lucas-dev-jwt-secret-change-in-production";
  return new TextEncoder().encode(secret);
}

/**
 * Firma un token JWT con algoritmo HS256 (compatible con Edge Runtime y Node.js).
 */
export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecret());
}

/**
 * Verifica y decodifica un token JWT. Retorna null si expiró o es inválido.
 */
export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role as UserRole,
      firstName: String(payload.firstName ?? ""),
      lastName: String(payload.lastName ?? ""),
    };
  } catch {
    return null;
  }
}

/**
 * Retorna la ruta de panel correspondiente a cada rol.
 */
export function getDashboardRouteForRole(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/panel/admin";
    case "DOCTOR":
      return "/panel/doctor";
    case "PATIENT":
    default:
      return "/panel/paciente";
  }
}
