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
  advantageMode: "none" | "advantage" | "disadvantage";
  randomSourceType: "standard" | "cryptographic";
  metadata?: Record<string, unknown>;
}

/**
 * RollResult - represents the result of rolling a single dice component
 * Embedded within DiceRoll (stored as JSON)
 */
export interface RollResult {
  type: "dice" | "modifier";
  notation?: string; // e.g., "2d6" (only for dice type)
  rolls?: number[]; // Individual dice results (only for dice type)
  value: number; // Subtotal for this component
  isAdvantage?: boolean; // True if this roll was selected via advantage
  isDisadvantage?: boolean; // True if this roll was selected via disadvantage
}
