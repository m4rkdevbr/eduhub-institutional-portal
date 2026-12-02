import { Redis } from 'ioredis';

let connection: Redis | null = null;

export function getRedisConnection(): Redis | null {
  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;
  if (!connection) {
    connection = new Redis(url, { maxRetriesPerRequest: null });
  }
  return connection;
}

export function redisDisponivel(): boolean {
  return !!process.env.REDIS_URL?.trim();
}
