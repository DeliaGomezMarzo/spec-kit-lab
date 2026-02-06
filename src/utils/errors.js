"use strict";
/**
 * Custom error classes for dice rolling engine
 * Provides semantic error types for better error handling
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerError = exports.NotFoundError = exports.ValidationError = exports.DiceEngineError = void 0;
/**
 * Base error class for dice engine errors
 */
class DiceEngineError extends Error {
    constructor(message) {
        super(message);
        this.name = 'DiceEngineError';
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.DiceEngineError = DiceEngineError;
/**
 * Validation error - thrown when input fails validation
 * Maps to HTTP 400 Bad Request
 */
class ValidationError extends DiceEngineError {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
/**
 * Not found error - thrown when a resource is not found
 * Maps to HTTP 404 Not Found
 */
class NotFoundError extends DiceEngineError {
    constructor(message) {
        super(message);
        this.name = 'NotFoundError';
    }
}
exports.NotFoundError = NotFoundError;
/**
 * Server error - thrown when an internal server error occurs
 * Maps to HTTP 500 Internal Server Error
 */
class ServerError extends DiceEngineError {
    constructor(message) {
        super(message);
        this.name = 'ServerError';
    }
}
exports.ServerError = ServerError;
//# sourceMappingURL=errors.js.map