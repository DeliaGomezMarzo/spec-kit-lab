/**
 * Constants for dice rolling engine
 * Defines limits and validation rules per constitution requirements
 */
export declare const MAX_DICE = 1000;
export declare const MAX_SIDES = 1000000;
export declare const MAX_EXPRESSION_LENGTH = 1000;
export declare const DICE_NOTATION_REGEX: RegExp;
export declare const MODIFIER_REGEX: RegExp;
export declare const EXPRESSION_COMPONENT_REGEX: RegExp;
export declare const VALID_EXPRESSION_REGEX: RegExp;
export declare const RESPONSE_TIME_THRESHOLD_MS = 200;
export declare const RESPONSE_TIME_WARNING_THRESHOLD_MS = 150;
export declare const DEFAULT_RANDOM_SOURCE: 'standard' | 'cryptographic';
export declare const DEFAULT_ADVANTAGE_MODE: 'none' | 'advantage' | 'disadvantage';
export declare const ERROR_MESSAGES: {
    readonly INVALID_NOTATION: "Invalid dice notation. Expected format: NdS (e.g., 2d6)";
    readonly INVALID_EXPRESSION: "Invalid dice expression. Use format like \"2d6+3\" or \"1d20-2\"";
    readonly TOO_MANY_DICE: "Too many dice. Maximum is 1000";
    readonly TOO_MANY_SIDES: "Too many sides. Maximum is 1000000";
    readonly EXPRESSION_TOO_LONG: "Expression too long. Maximum length is 1000";
    readonly INVALID_DICE_COUNT: "Dice count must be a positive integer";
    readonly INVALID_SIDES: "Sides must be a positive integer";
    readonly ZERO_DICE: "Cannot roll zero dice";
    readonly CONSECUTIVE_OPERATORS: "Expression contains consecutive operators (e.g., \"++\", \"--\")";
    readonly ROLL_NOT_FOUND: "Dice roll not found";
    readonly DATABASE_ERROR: "Database operation failed";
};
//# sourceMappingURL=constants.d.ts.map