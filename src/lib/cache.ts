import { Redis } from "@upstash/redis";
import { unstable_cache } from "next/cache";
import { computeGitWrapAnalytics } from "./analytics";
import { fetchGitHubWrapRaw } from "./github";
import type { GitWrapData, SupportedYear } from "./types";

const SIX_HOURS_SECONDS = 60 * 60 * 6;

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

async function fetchAndComputeWrap(
  username: string,
  year: SupportedYear
): Promise<GitWrapData> {
  const raw = await fetchGitHubWrapRaw(username, year);
  return computeGitWrapAnalytics(raw, year);
}

/**
 * Fetches and normalizes a user's Gitwrap payload, cached for 6 hours.
 * Uses Upstash Redis when UPSTASH_REDIS_REST_URL is configured;
 * otherwise falls back to Next.js unstable_cache with tag `gitwrap-{username}-{year}`.
 */
export async function getCachedGitWrap(
  username: string,
  year: SupportedYear
): Promise<GitWrapData> {
  const normalizedUser = username.toLowerCase();
  const cacheKey = `gitwrap-v2-${normalizedUser}-${year}`;

  const redis = getRedisClient();
  if (redis) {
    try {
      const cached = await redis.get<GitWrapData>(cacheKey);
      if (cached) {
        return cached;
      }
    } catch {
      // Fall through to live fetch if Redis is temporarily unavailable
    }

    const fresh = await fetchAndComputeWrap(username, year);

    try {
      await redis.set(cacheKey, fresh, { ex: SIX_HOURS_SECONDS });
    } catch {
      // Non-fatal cache write failure
    }

    return fresh;
  }

  const nextCached = unstable_cache(
    async () => fetchAndComputeWrap(username, year),
    [cacheKey],
    {
      revalidate: SIX_HOURS_SECONDS,
      tags: [cacheKey],
    }
  );

  return nextCached();
}
