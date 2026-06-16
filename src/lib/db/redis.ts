import Redis from 'ioredis';

const REDIS_URI = process.env.REDIS_URI;

class InMemoryRedisMock {
  private store = new Map<string, { val: any; expiresAt?: number }>();

  pipeline() {
    const commands: (() => any)[] = [];
    const pipelineObj = {
      incr: (key: string) => {
        commands.push(() => {
          const item = this.store.get(key) || { val: 0 };
          item.val = Number(item.val) + 1;
          this.store.set(key, item);
          return [null, item.val];
        });
        return pipelineObj;
      },
      ttl: (key: string) => {
        commands.push(() => {
          const item = this.store.get(key);
          if (!item) return [null, -2];
          if (item.expiresAt) {
            const ttl = Math.ceil((item.expiresAt - Date.now()) / 1000);
            return [null, ttl > 0 ? ttl : -2];
          }
          return [null, -1];
        });
        return pipelineObj;
      },
      exec: async () => {
        return commands.map(cmd => cmd());
      }
    };
    return pipelineObj;
  }

  async expire(key: string, seconds: number) {
    const item = this.store.get(key);
    if (item) {
      item.expiresAt = Date.now() + seconds * 1000;
    }
    return 1;
  }

  async get(key: string) {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && item.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return String(item.val);
  }

  async set(key: string, val: string) {
    this.store.set(key, { val });
    return 'OK';
  }
}

let redisClient: any;
if (process.env.NODE_ENV === 'production') {
  if (REDIS_URI) {
    try {
      redisClient = new Redis(REDIS_URI, {
        maxRetriesPerRequest: 1,
        connectTimeout: 2000,
        retryStrategy: () => null,
      });
      redisClient.on('error', () => {});
    } catch {
      redisClient = new InMemoryRedisMock();
    }
  } else {
    redisClient = new InMemoryRedisMock();
  }
} else {
  if (!(global as any).redis) {
    if (REDIS_URI) {
      try {
        const client = new Redis(REDIS_URI, {
          maxRetriesPerRequest: 1,
          connectTimeout: 1000,
          lazyConnect: true,
          retryStrategy: () => null,
        });
        // Silent error handler to prevent Node unhandled exceptions
        client.on('error', () => {});
        (global as any).redis = client as any;
      } catch {
        (global as any).redis = new InMemoryRedisMock() as any;
      }
    } else {
      (global as any).redis = new InMemoryRedisMock() as any;
    }
  }
  redisClient = (global as any).redis;
}

export const redis = redisClient;
export default redis;
