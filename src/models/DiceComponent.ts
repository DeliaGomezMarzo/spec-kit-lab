/**
 * DiceComponent - represents a single component in a dice expression
 * Transient object used during parsing
 */
export interface DiceComponent {
  type: "dice" | "modifier";

  // For dice type (e.g., "2d6")
  count?: number; // Number of dice (e.g., 2)
  sides?: number; // Number of sides (e.g., 6)
  notation?: string; // Full notation (e.g., "2d6")

  // For modifier type (e.g., "+3", "-2")
  modifier?: number; // The modifier value (positive or negative)
  operator?: "+" | "-"; // The operator
}
