"use strict";
/**
 * Constants for dice rolling engine
 * Defines limits and validation rules per constitution requirements
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ERROR_MESSAGES = exports.DEFAULT_ADVANTAGE_MODE = exports.DEFAULT_RANDOM_SOURCE = exports.RESPONSE_TIME_WARNING_THRESHOLD_MS = exports.RESPONSE_TIME_THRESHOLD_MS = exports.VALID_EXPRESSION_REGEX = exports.EXPRESSION_COMPONENT_REGEX = exports.MODIFIER_REGEX = exports.DICE_NOTATION_REGEX = exports.MAX_EXPRESSION_LENGTH = exports.MAX_SIDES = exports.MAX_DICE = void 0;
// Validation limits (safety constraints)
exports.MAX_DICE = 1000;
exports.MAX_SIDES = 1000000;
exports.MAX_EXPRESSION_LENGTH = 1000;
// Regular expressions for parsing
exports.DICE_NOTATION_REGEX = /^(\d+)d(\d+)$/i;
exports.MODIFIER_REGEX = /^([+-])(\d+)$/;
exports.EXPRESSION_COMPONENT_REGEX = /(\d+d\d+|[+-]\d+)/gi;
exports.VALID_EXPRESSION_REGEX = /^(\d+d\d+)([+-]\d+)*$/i;
// Performance thresholds (per constitution Principle V)
exports.RESPONSE_TIME_THRESHOLD_MS = 200;
exports.RESPONSE_TIME_WARNING_THRESHOLD_MS = 150;
// Default configuration
exports.DEFAULT_RANDOM_SOURCE = 'standard';
exports.DEFAULT_ADVANTAGE_MODE = 'none';
// Error messages
exports.ERROR_MESSAGES = {
    INVALID_NOTATION: 'Invalid dice notation. Expected format: NdS (e.g., 2d6)',
    INVALID_EXPRESSION: 'Invalid dice expression. Use format like "2d6+3" or "1d20-2"',
    TOO_MANY_DICE: `Too many dice. Maximum is ${exports.MAX_DICE}`,
    TOO_MANY_SIDES: `Too many sides. Maximum is ${exports.MAX_SIDES}`,
    EXPRESSION_TOO_LONG: `Expression too long. Maximum length is ${exports.MAX_EXPRESSION_LENGTH}`,
    INVALID_DICE_COUNT: 'Dice count must be a positive integer',
    INVALID_SIDES: 'Sides must be a positive integer',
    ZERO_DICE: 'Cannot roll zero dice',
    CONSECUTIVE_OPERATORS: 'Expression contains consecutive operators (e.g., "++", "--")',
    ROLL_NOT_FOUND: 'Dice roll not found',
    DATABASE_ERROR: 'Database operation failed',
};
//# sourceMappingURL=constants.js.map