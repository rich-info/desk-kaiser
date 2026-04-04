import type { MiddlewareHandler } from "hono";

const requestCounts = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(
  maxRequests: number = 20,
  windowMs: number = 60_000,
): MiddlewareHandler {
  return async (c, next) => {
    const ip = c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip") ?? "unknown";
    const now = Date.now();

    const record = requestCounts.get(ip);
    if (!record || now > record.resetAt) {
      requestCounts.set(ip, { count: 1, resetAt: now + windowMs });
      await next();
      return;
    }

    record.count++;
    if (record.count > maxRequests) {
      c.header("Retry-After", String(Math.ceil((record.resetAt - now) / 1000)));
      return c.json({ error: "Zu viele Anfragen. Bitte warte kurz." }, 429);
    }

    await next();
  };
}

// Periodic cleanup of old entries (every 5 min)
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of requestCounts) {
    if (now > record.resetAt) {
      requestCounts.delete(ip);
    }
  }
}, 5 * 60_000);
