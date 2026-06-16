import argon2 from 'argon2';

/**
 * Hashes a plaintext password using Argon2id with enterprise-grade parameters
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64MB memory
    timeCost: 3,       // 3 iterations
    parallelism: 4,    // 4 parallel threads
  });
}

/**
 * Verifies a plaintext password against an Argon2id hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    return false;
  }
}
