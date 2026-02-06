/**
 * Global error handler middleware
 * Handles all errors thrown in the application and returns appropriate HTTP responses
 */
import { Request, Response, NextFunction } from "express";
import {
  ValidationError,
  NotFoundError,
  ServerError,
  DiceEngineError,
} from "../utils/errors";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Log the error
  console.error("Error:", {
    name: err.name,
    message: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Handle specific error types
  if (err instanceof ValidationError) {
    res.status(400).json({
      error: "Validation Error",
      message: err.message,
    });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({
      error: "Not Found",
      message: err.message,
    });
    return;
  }

  if (err instanceof DiceEngineError || err instanceof ServerError) {
    res.status(500).json({
      error: "Server Error",
      message: "An internal server error occurred",
    });
    return;
  }

  // Handle unknown errors
  res.status(500).json({
    error: "Server Error",
    message: "An unexpected error occurred",
  });
}
