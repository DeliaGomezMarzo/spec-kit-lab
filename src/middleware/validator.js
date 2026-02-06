"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequestBody = validateRequestBody;
exports.validateUUID = validateUUID;
exports.validateUUIDParam = validateUUIDParam;
exports.validatePaginationParams = validatePaginationParams;
const errors_1 = require("../utils/errors");
/**
 * Validates that request body exists and is not empty
 */
function validateRequestBody(req, res, next) {
    if (!req.body || Object.keys(req.body).length === 0) {
        throw new errors_1.ValidationError('Request body is required');
    }
    next();
}
/**
 * Validates UUID format
 */
function validateUUID(uuid) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
}
/**
 * Middleware to validate UUID parameter
 */
function validateUUIDParam(paramName) {
    return (req, res, next) => {
        const uuid = req.params[paramName];
        if (!validateUUID(uuid)) {
            throw new errors_1.ValidationError(`Invalid UUID format for parameter: ${paramName}`);
        }
        next();
    };
}
/**
 * Validates pagination parameters (limit and offset)
 */
function validatePaginationParams(req, res, next) {
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    if (limit < 1 || limit > 100) {
        throw new errors_1.ValidationError('Limit must be between 1 and 100');
    }
    if (offset < 0) {
        throw new errors_1.ValidationError('Offset must be 0 or greater');
    }
    // Attach validated params to request
    req.query.limit = limit.toString();
    req.query.offset = offset.toString();
    next();
}
//# sourceMappingURL=validator.js.map