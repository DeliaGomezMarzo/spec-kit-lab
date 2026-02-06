/**
 * Global error handler middleware
 * Handles all errors thrown in the application and returns appropriate HTTP responses
 */
import { Request, Response, NextFunction } from 'express';
export declare function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=errorHandler.d.ts.map