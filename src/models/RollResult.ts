/**
 * RollResult - represents a single component's result in a dice expression
 * This is a transient object (not directly persisted, but embedded in DiceRoll)
 */
export interface RollResult {
  type: "dice" | "modifier";
  notation?: string; // e.g., "2d6" for dice rolls
  rolls?: number[]; // Individual die results for dice type
  value: number; // The total/subtotal value of this component
  isAdvantage?: boolean; // If this result was selected via advantage
  isDisadvantage?: boolean; // If this result was selected via disadvantage
}
