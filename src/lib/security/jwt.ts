import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error('JWT secrets are not defined in environment variables.');
}

export interface TokenPayload {
  userId: string;
  roleName: string;
  permissions: string[];
}

/**
 * Signs an access token valid for 15 minutes
 */
export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET!, { expiresIn: '15m' });
}

/**
 * Signs a refresh token valid for 7 days
 */
export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET!, { expiresIn: '7d' });
}

/**
 * Verifies an access token and returns payload or null if invalid/expired
 */
export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET!) as TokenPayload;
  } catch (e) {
    return null;
  }
}

/**
 * Verifies a refresh token and returns payload or null if invalid/expired
 */
export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET!) as TokenPayload;
  } catch (e) {
    return null;
  }
}
