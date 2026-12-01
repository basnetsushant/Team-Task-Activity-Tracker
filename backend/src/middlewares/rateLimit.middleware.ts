import type { Request, Response, NextFunction } from "express";
import redis from "../config/redis.js";

// Maximum number of requests allowed per window
const MAX_REQUESTS = 10;

// Time window in seconds (15 minutes)
const WINDOW_SECONDS = 15 * 60;

export const rateLimitMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Use client IP + route path as the key
    // This means limits are tracked per IP per endpoint
    // e.g. "rate_limit:/api/auth/login:192.168.1.1"
    const ip = req.ip ?? "unknown";
    const key = `rate_limit:${req.path}:${ip}`;

    // Atomically increment the counter for this IP + route
    // If the key doesn't exist, Redis creates it at 0 then increments to 1
    const requests = await redis.incr(key);

    // On the first request, set the expiry window
    // This means the counter resets after WINDOW_SECONDS automatically
    if (requests === 1) {
      await redis.expire(key, WINDOW_SECONDS);
    }

    // Set headers so the client knows their limit status
    res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, MAX_REQUESTS - requests));

    // If the counter exceeds the limit, block the request
    if (requests > MAX_REQUESTS) {
      res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
      });
      return;
    }

    // Request is within limit — continue to the controller
    next();
  } catch (err) {
    // If Redis is down, fail open (allow the request)
    // Better to let requests through than block all users due to Redis outage
    console.error("Rate limit error:", err);
    next();
  }
};
