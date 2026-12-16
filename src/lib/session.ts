import { SignJWT, jwtVerify } from "jose";

/** Edge/Node-safe session helpers (no Prisma / bcrypt imports here). */

export const SESSION_COOKIE = "cashier_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

export type Role = "admin" | "karyawan";

export interface SessionPayload {
  uid: number;
  shopId: string;
  role: Role;
  name: string;
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    const { uid, shopId, role, name } = payload;
    if (
      typeof uid !== "number" ||
      typeof shopId !== "string" ||
      (role !== "admin" && role !== "karyawan") ||
      typeof name !== "string"
    ) {
      return null;
    }
    return { uid, shopId, role, name };
  } catch {
    return null;
  }
}
