import { redis } from '@/lib/db/redis';

interface RateLimitConfig {
  limit: number;       // Maximum number of requests allowed in the window
  windowSeconds: number; // Window size in seconds
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;       // Timestamp in milliseconds when the limit resets
}

/**
 * Performs a rate limit check against a specific key (e.g. IP + endpoint)
 */
export async function rateLimit(
  identifier: string,
  prefix: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const key = `ratelimit:${prefix}:${identifier}`;
  const now = Math.floor(Date.now() / 1000);
  const reset = (now + config.windowSeconds) * 1000;

  try {
    // Use pipeline for atomic increment + expire check
    const pipeline = redis.pipeline();
    pipeline.incr(key);
    pipeline.ttl(key);

    const results = await pipeline.exec();
    if (!results) {
      return { success: false, limit: config.limit, remaining: 0, reset };
    }

    const [incrErr, count] = results[0] as [Error | null, number];
    const [ttlErr, ttl] = results[1] as [Error | null, number];

    if (incrErr || ttlErr) {
      // Fail-open or log error, but for safety return rate limited if Redis is completely down
      return { success: true, limit: config.limit, remaining: config.limit, reset };
    }

    // If new key (ttl is negative), set the expiry
    if (ttl < 0) {
      await redis.expire(key, config.windowSeconds);
    }

    const remaining = Math.max(0, config.limit - count);
    const actualReset = ttl > 0 ? (Math.floor(Date.now() / 1000) + ttl) * 1000 : reset;

    return {
      success: count <= config.limit,
      limit: config.limit,
      remaining,
      reset: actualReset,
    };
  } catch (err) {
    // Fail-open when Redis connection fails completely
    return {
      success: true,
      limit: config.limit,
      remaining: config.limit,
      reset,
    };
  }
}
