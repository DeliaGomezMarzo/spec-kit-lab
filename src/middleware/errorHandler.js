"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const errors_1 = require("../utils/errors");
function errorHandler(err, req, res, next) {
    // Log the error
    console.error('Error:', {
        name: err.name,
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        path: req.path,
        method: req.method,
    });
    // Handle specific error types
    if (err instanceof errors_1.ValidationError) {
        res.status(400).json({
            error: 'Validation Error',
            message: err.message,
        });
        return;
    }
    if (err instanceof errors_1.NotFoundError) {
        res.status(404).json({
            error: 'Not Found',
            message: err.message,
        });
        return;
    }
    if (err instanceof errors_1.DiceEngineError || err instanceof errors_1.ServerError) {
        res.status(500).json({
            error: 'Server Error',
            message: 'An internal server error occurred',
        });
        return;
    }
    // Handle unknown errors
    res.status(500).json({
        error: 'Server Error',
        message: 'An unexpected error occurred',
    });
}
//# sourceMappingURL=errorHandler.js.map