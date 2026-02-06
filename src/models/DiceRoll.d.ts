/**
 * DiceRoll model - represents a persisted dice roll in the database
 * Matches Prisma schema definition
 */
export interface DiceRoll {
    id: string;
    expression: string;
    results: RollResult[];
    total: number;
    timestamp: Date;
    advantageMode: 'none' | 'advantage' | 'disadvantage';
    randomSourceType: 'standard' | 'cryptographic';
    metadata?: Record<string, unknown>;
}
/**
 * RollResult - represents the result of rolling a single dice component
 * Embedded within DiceRoll (stored as JSON)
 */
export interface RollResult {
    type: 'dice' | 'modifier';
    notation?: string;
    rolls?: number[];
    value: number;
    isAdvantage?: boolean;
    isDisadvantage?: boolean;
}
//# sourceMappingURL=DiceRoll.d.ts.map