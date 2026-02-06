/**
 * Performance logger middleware
 * Logs response time for each request and warns if threshold exceeded
 * Per constitution Principle V: Performance (<200ms requirement)
 */
import { Request, Response, NextFunction } from 'express';
export declare function performanceLogger(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=performanceLogger.d.ts.map