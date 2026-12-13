import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

function sessionSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('Configure JWT_SECRET com pelo menos 32 caracteres.');
  return secret;
}
const JWT_ISSUER = 'condomtrack';
const JWT_AUDIENCE = 'condomtrack-resident';

// Token expiration: 7 days (same as before)
const TOKEN_EXPIRATION = '7d';

/**
 * Resident session payload stored in JWT
 */
export interface ResidentJWTPayload {
  apartmentId: string;
  condominiumId: string;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  residentEmail: string | null;
  condominiumName: string;
  isResident: true;
  loginAt: string;
}

/**
 * Full JWT payload including standard claims
 */
interface FullJWTPayload extends ResidentJWTPayload {
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

/**
 * Generate a secure JWT for resident session
 *
 * @param payload - Resident session data
 * @returns Signed JWT token
 */
export function generateResidentToken(payload: ResidentJWTPayload): string {
  return jwt.sign(payload, sessionSecret(), {
    expiresIn: TOKEN_EXPIRATION,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

/**
 * Verify and decode a resident JWT
 *
 * @param token - JWT token to verify
 * @returns Decoded payload or null if invalid
 */
export function verifyResidentToken(token: string): ResidentJWTPayload | null {
  try {
    const decoded = jwt.verify(token, sessionSecret(), {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as FullJWTPayload;

    // Extract only the session data (exclude JWT standard claims)
    const { iat, exp, iss, aud, ...sessionData } = decoded;

    return sessionData as ResidentJWTPayload;
  } catch (error) {
    // Token is invalid, expired, or tampered with
    if (error instanceof jwt.TokenExpiredError) {
      console.warn('Resident token expired');
    } else if (error instanceof jwt.JsonWebTokenError) {
      console.warn('Invalid resident token:', error.message);
    }
    return null;
  }
}

/**
 * Check if a token is expired without throwing
 *
 * @param token - JWT token to check
 * @returns true if expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as FullJWTPayload | null;
    if (!decoded || !decoded.exp) {
      return true;
    }
    return Date.now() >= decoded.exp * 1000;
  } catch {
    return true;
  }
}

/**
 * Get remaining time until token expires
 *
 * @param token - JWT token
 * @returns Remaining time in seconds, or 0 if expired/invalid
 */
export function getTokenRemainingTime(token: string): number {
  try {
    const decoded = jwt.decode(token) as FullJWTPayload | null;
    if (!decoded || !decoded.exp) {
      return 0;
    }
    const remaining = decoded.exp * 1000 - Date.now();
    return remaining > 0 ? Math.floor(remaining / 1000) : 0;
  } catch {
    return 0;
  }
}

/**
 * Get the current resident session from cookies
 * Centralizes session retrieval logic for all resident API routes
 *
 * @returns Resident session data or null if not authenticated
 */
export async function getResidentSession(): Promise<ResidentJWTPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('resident_session');

  if (!sessionCookie) {
    return null;
  }

  const session = verifyResidentToken(sessionCookie.value);
  if (!session?.isResident || !session.apartmentId || !session.condominiumId) return null;
  const { prisma } = await import('./prisma');
  const unit = await prisma.apartment.findFirst({
    where: {
      id: session.apartmentId, condominiumId: session.condominiumId,
      active: true, condominium: { active: true },
    },
    select: { updatedAt: true },
  });
  if (!unit || !(Date.parse(session.loginAt) >= unit.updatedAt.getTime())) return null;
  return session;
}
