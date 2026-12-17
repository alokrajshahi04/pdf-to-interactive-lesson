import { Redis } from "@upstash/redis";

let client: Redis | undefined;

// Static builds and the two local learning paths do not use Redis.
export function getRedis(): Redis {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error("The course queue is not configured.");
  }
  return client ??= Redis.fromEnv();
}
