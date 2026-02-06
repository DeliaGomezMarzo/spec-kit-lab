/**
 * Custom error classes for dice rolling engine
 * Provides semantic error types for better error handling
 */

/**
 * Base error class for dice engine errors
 */
export class DiceEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DiceEngineError";
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error - thrown when input fails validation
 * Maps to HTTP 400 Bad Request
 */
export class ValidationError extends DiceEngineError {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * Not found error - thrown when a resource is not found
 * Maps to HTTP 404 Not Found
 */
export class NotFoundError extends DiceEngineError {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

/**
 * Server error - thrown when an internal server error occurs
 * Maps to HTTP 500 Internal Server Error
 */
export class ServerError extends DiceEngineError {
  constructor(message: string) {
    super(message);
    this.name = "ServerError";
  }
}
