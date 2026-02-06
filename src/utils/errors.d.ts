/**
 * Custom error classes for dice rolling engine
 * Provides semantic error types for better error handling
 */
/**
 * Base error class for dice engine errors
 */
export declare class DiceEngineError extends Error {
    constructor(message: string);
}
/**
 * Validation error - thrown when input fails validation
 * Maps to HTTP 400 Bad Request
 */
export declare class ValidationError extends DiceEngineError {
    constructor(message: string);
}
/**
 * Not found error - thrown when a resource is not found
 * Maps to HTTP 404 Not Found
 */
export declare class NotFoundError extends DiceEngineError {
    constructor(message: string);
}
/**
 * Server error - thrown when an internal server error occurs
 * Maps to HTTP 500 Internal Server Error
 */
export declare class ServerError extends DiceEngineError {
    constructor(message: string);
}
//# sourceMappingURL=errors.d.ts.map