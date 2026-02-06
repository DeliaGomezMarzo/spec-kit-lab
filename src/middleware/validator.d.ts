/**
 * Request validator middleware
 * Provides validation utilities for incoming requests
 */
import { Request, Response, NextFunction } from 'express';
/**
 * Validates that request body exists and is not empty
 */
export declare function validateRequestBody(req: Request, res: Response, next: NextFunction): void;
/**
 * Validates UUID format
 */
export declare function validateUUID(uuid: string): boolean;
/**
 * Middleware to validate UUID parameter
 */
export declare function validateUUIDParam(paramName: string): (req: Request, res: Response, next: NextFunction) => void;
/**
 * Validates pagination parameters (limit and offset)
 */
export declare function validatePaginationParams(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=validator.d.ts.map