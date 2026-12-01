import crypto from "crypto";

/**
 * Módulo de encriptación simétrica AES-256-GCM para datos médicos sensibles
 * (diagnósticos, indicaciones, recetas, alergias y antecedentes clínicos).
 *
 * Formato almacenado en BD: "v1:<iv_hex>:<authTag_hex>:<ciphertext_hex>"
 */

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96 bits recomendado para GCM
const PREFIX = "v1";

function getEncryptionKey(): Buffer {
  const raw =
    process.env.ENCRYPTION_KEY ||
    "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

  // Si es hex de 64 caracteres (32 bytes), lo usamos directo; si no, derivamos SHA-256
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  return crypto.createHash("sha256").update(raw).digest();
}

/**
 * Encripta un texto plano en formato autenticado AES-256-GCM.
 */
export function encryptSensitive(plainText: string | null | undefined): string | null {
  if (!plainText || plainText.trim() === "") return null;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `${PREFIX}:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Desencripta un valor cifrado previamente con encryptSensitive.
 * Si el texto no tiene el prefijo v1 (por compatibilidad), lo devuelve seguro.
 */
export function decryptSensitive(cipherText: string | null | undefined): string {
  if (!cipherText) return "";

  const parts = cipherText.split(":");
  if (parts.length !== 4 || parts[0] !== PREFIX) {
    return cipherText;
  }

  try {
    const [, ivHex, authTagHex, encryptedHex] = parts;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      key,
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "[Dato clínico protegido - error al desencriptar]";
  }
}
