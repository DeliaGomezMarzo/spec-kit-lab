/**
 * DiceExpression - represents a parsed dice expression
 * Transient object used during parsing and evaluation
 */
import { DiceComponent } from "./DiceComponent";

export interface DiceExpression {
  original: string; // Original expression string
  normalized: string; // Normalized version (whitespace removed, lowercase)
  components: DiceComponent[]; // Parsed components
  isValid: boolean; // Whether the expression is valid
  errors?: string[]; // Validation errors if any
}
