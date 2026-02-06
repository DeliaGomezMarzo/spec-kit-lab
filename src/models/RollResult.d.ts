/**
 * RollResult - represents a single component's result in a dice expression
 * This is a transient object (not directly persisted, but embedded in DiceRoll)
 */
export interface RollResult {
    type: 'dice' | 'modifier';
    notation?: string;
    rolls?: number[];
    value: number;
    isAdvantage?: boolean;
    isDisadvantage?: boolean;
}
//# sourceMappingURL=RollResult.d.ts.map