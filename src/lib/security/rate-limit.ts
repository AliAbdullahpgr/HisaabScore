import "server-only";

import { NextRequest } from "next/server";

type RateBucket = {
  timestamps: number[];
};

const buckets = new Map<string, RateBucket>();

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < windowMs);

  if (bucket.timestamps.length >= limit) {
    buckets.set(key, bucket);
    return false;
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return true;
}

export function enforceUidAndIpRateLimit(
  uid: string,
  ip: string,
  uidLimit = 20,
  ipLimit = 40,
  windowMs = 60_000
): boolean {
  const uidAllowed = consumeRateLimit(`uid:${uid}`, uidLimit, windowMs);
  const ipAllowed = consumeRateLimit(`ip:${ip}`, ipLimit, windowMs);
  return uidAllowed && ipAllowed;
}
