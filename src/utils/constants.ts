/**
 * Constants for dice rolling engine
 * Defines limits and validation rules per constitution requirements
 */

// Validation limits (safety constraints)
export const MAX_DICE = 1000;
export const MAX_SIDES = 1000000;
export const MAX_EXPRESSION_LENGTH = 1000;

// Regular expressions for parsing
export const DICE_NOTATION_REGEX = /^(\d+)d(\d+)$/i;
export const MODIFIER_REGEX = /^([+-])(\d+)$/;
export const EXPRESSION_COMPONENT_REGEX = /(\d+d\d+|[+-]\d+)/gi;
export const VALID_EXPRESSION_REGEX = /^(\d+d\d+)([+-]\d+)*$/i;

// Performance thresholds (per constitution Principle V)
export const RESPONSE_TIME_THRESHOLD_MS = 200;
export const RESPONSE_TIME_WARNING_THRESHOLD_MS = 150;

// Default configuration
export const DEFAULT_RANDOM_SOURCE: "standard" | "cryptographic" = "standard";
export const DEFAULT_ADVANTAGE_MODE: "none" | "advantage" | "disadvantage" =
  "none";

// Error messages
export const ERROR_MESSAGES = {
  INVALID_NOTATION: "Invalid dice notation. Expected format: NdS (e.g., 2d6)",
  INVALID_EXPRESSION:
    'Invalid dice expression. Use format like "2d6+3" or "1d20-2"',
  TOO_MANY_DICE: `Too many dice. Maximum is ${MAX_DICE}`,
  TOO_MANY_SIDES: `Too many sides. Maximum is ${MAX_SIDES}`,
  EXPRESSION_TOO_LONG: `Expression too long. Maximum length is ${MAX_EXPRESSION_LENGTH}`,
  INVALID_DICE_COUNT: "Dice count must be a positive integer",
  INVALID_SIDES: "Sides must be a positive integer",
  ZERO_DICE: "Cannot roll zero dice",
  CONSECUTIVE_OPERATORS:
    'Expression contains consecutive operators (e.g., "++", "--")',
  ROLL_NOT_FOUND: "Dice roll not found",
  DATABASE_ERROR: "Database operation failed",
} as const;
