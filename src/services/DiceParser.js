"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiceParser = void 0;
const constants_1 = require("../utils/constants");
class DiceParser {
    /**
     * Parse a dice notation expression
     * @param expression - Dice notation string (e.g., "2d6", "1d20+5")
     * @returns DiceExpression object with parsed components and validation status
     */
    parse(expression) {
        const errors = [];
        // Normalize: trim whitespace and convert to lowercase
        const original = expression;
        const normalized = expression.trim().toLowerCase();
        // Validate expression length
        if (normalized.length === 0) {
            errors.push(constants_1.ERROR_MESSAGES.INVALID_NOTATION);
            return { original, normalized, components: [], isValid: false, errors };
        }
        if (normalized.length > constants_1.MAX_EXPRESSION_LENGTH) {
            errors.push(constants_1.ERROR_MESSAGES.EXPRESSION_TOO_LONG);
            return { original, normalized, components: [], isValid: false, errors };
        }
        // Extract all components (dice groups and modifiers)
        const componentMatches = normalized.match(constants_1.EXPRESSION_COMPONENT_REGEX);
        if (!componentMatches || componentMatches.length === 0) {
            errors.push(constants_1.ERROR_MESSAGES.INVALID_NOTATION);
            return { original, normalized, components: [], isValid: false, errors };
        }
        const components = [];
        // Parse each component
        for (const match of componentMatches) {
            const diceMatch = match.match(constants_1.DICE_NOTATION_REGEX);
            if (diceMatch) {
                // Parse dice notation (e.g., "2d6")
                const count = parseInt(diceMatch[1], 10);
                const sides = parseInt(diceMatch[2], 10);
                // Validate dice count
                if (count === 0) {
                    errors.push(constants_1.ERROR_MESSAGES.ZERO_DICE);
                    continue;
                }
                if (count < 0 || !Number.isInteger(count)) {
                    errors.push(constants_1.ERROR_MESSAGES.INVALID_DICE_COUNT);
                    continue;
                }
                if (count > constants_1.MAX_DICE) {
                    errors.push(constants_1.ERROR_MESSAGES.TOO_MANY_DICE);
                    continue;
                }
                // Validate sides
                if (sides <= 0 || !Number.isInteger(sides)) {
                    errors.push(constants_1.ERROR_MESSAGES.INVALID_SIDES);
                    continue;
                }
                if (sides > constants_1.MAX_SIDES) {
                    errors.push(constants_1.ERROR_MESSAGES.TOO_MANY_SIDES);
                    continue;
                }
                components.push({
                    type: 'dice',
                    count,
                    sides,
                    notation: match,
                });
            }
            else if (/^[+-]\d+$/.test(match)) {
                // Parse modifier (e.g., "+3", "-2")
                const operator = match[0];
                const value = parseInt(match.slice(1), 10);
                const modifier = operator === '+' ? value : -value;
                components.push({
                    type: 'modifier',
                    modifier,
                    operator,
                });
            }
            else {
                errors.push(constants_1.ERROR_MESSAGES.INVALID_NOTATION);
            }
        }
        // Check for consecutive operators
        if (/[+-]{2,}/.test(normalized)) {
            errors.push(constants_1.ERROR_MESSAGES.CONSECUTIVE_OPERATORS);
        }
        const isValid = errors.length === 0 && components.length > 0;
        return {
            original,
            normalized,
            components,
            isValid,
            errors: errors.length > 0 ? errors : undefined,
        };
    }
}
exports.DiceParser = DiceParser;
//# sourceMappingURL=DiceParser.js.map