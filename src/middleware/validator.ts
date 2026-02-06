/**
 * Request validator middleware
 * Provides validation utilities for incoming requests
 */
import { Request, Response, NextFunction } from "express";
import { ValidationError } from "../utils/errors";

/**
 * Validates that request body exists and is not empty
 */
export function validateRequestBody(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.body || Object.keys(req.body).length === 0) {
    throw new ValidationError("Request body is required");
  }
  next();
}

/**
 * Validates UUID format
 */
export function validateUUID(uuid: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Middleware to validate UUID parameter
 */
export function validateUUIDParam(paramName: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const uuid = req.params[paramName];
    if (!validateUUID(uuid)) {
      throw new ValidationError(
        `Invalid UUID format for parameter: ${paramName}`,
      );
    }
    next();
  };
}

/**
 * Validates pagination parameters (limit and offset)
 */
export function validatePaginationParams(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const limit = parseInt(req.query.limit as string) || 10;
  const offset = parseInt(req.query.offset as string) || 0;

  if (limit < 1 || limit > 100) {
    throw new ValidationError("Limit must be between 1 and 100");
  }

  if (offset < 0) {
    throw new ValidationError("Offset must be 0 or greater");
  }

  // Attach validated params to request
  req.query.limit = limit.toString();
  req.query.offset = offset.toString();

  next();
}
