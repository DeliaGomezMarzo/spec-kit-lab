/**
 * Performance logger middleware
 * Logs response time for each request and warns if threshold exceeded
 * Per constitution Principle V: Performance (<200ms requirement)
 */
import { Request, Response, NextFunction } from "express";
import {
  RESPONSE_TIME_THRESHOLD_MS,
  RESPONSE_TIME_WARNING_THRESHOLD_MS,
} from "../utils/constants";

export function performanceLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const startTime = Date.now();

  // Capture response finish event
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const method = req.method;
    const path = req.path;
    const statusCode = res.statusCode;

    // Log basic request info
    console.log(`${method} ${path} - ${statusCode} - ${duration}ms`);

    // Warn if response time exceeds warning threshold
    if (duration > RESPONSE_TIME_WARNING_THRESHOLD_MS) {
      console.warn(
        `⚠️  Slow response detected: ${method} ${path} took ${duration}ms`,
      );
    }

    // Error if response time exceeds threshold (constitution requirement)
    if (duration > RESPONSE_TIME_THRESHOLD_MS) {
      console.error(
        `❌ Response time exceeded threshold: ${method} ${path} took ${duration}ms (limit: ${RESPONSE_TIME_THRESHOLD_MS}ms)`,
      );
    }
  });

  next();
}
