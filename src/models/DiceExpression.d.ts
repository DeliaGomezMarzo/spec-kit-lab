/**
 * DiceExpression - represents a parsed dice expression
 * Transient object used during parsing and evaluation
 */
export interface DiceExpression {
    original: string;
    normalized: string;
    components: DiceComponent[];
    isValid: boolean;
    errors?: string[];
}
//# sourceMappingURL=DiceExpression.d.ts.map