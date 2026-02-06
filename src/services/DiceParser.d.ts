/**
 * DiceParser - Parses and validates dice notation expressions
 * Supports basic notation (e.g., "2d6", "1d20")
 */
import { DiceExpression } from '../models/DiceExpression';
export declare class DiceParser {
    /**
     * Parse a dice notation expression
     * @param expression - Dice notation string (e.g., "2d6", "1d20+5")
     * @returns DiceExpression object with parsed components and validation status
     */
    parse(expression: string): DiceExpression;
}
//# sourceMappingURL=DiceParser.d.ts.map