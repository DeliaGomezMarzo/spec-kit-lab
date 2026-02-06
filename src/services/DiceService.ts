/**
 * DiceService - Orchestrates dice rolling workflow
 * Coordinates parsing, rolling, and persistence
 */
import { v4 as uuidv4 } from "uuid";
import { DiceRoll } from "../models/DiceRoll";
import { DiceParser } from "./DiceParser";
import { DiceRoller } from "./DiceRoller";
import { RandomSource } from "./RandomSource";
import { DiceRollRepository } from "../repositories/DiceRollRepository";
import { ValidationError } from "../utils/errors";
import { RandomSourceType } from "../models/RandomSourceConfig";

export class DiceService {
  private parser: DiceParser;
  private repository?: DiceRollRepository;

  constructor(repository?: DiceRollRepository) {
    this.parser = new DiceParser();
    this.repository = repository;
  }

  /**
   * Roll dice based on expression
   * @param expression - Dice notation expression (e.g., "2d6", "1d20+5")
   * @param advantageMode - Advantage/disadvantage mode (default: "none")
   * @param randomSourceType - Random source type (default: "standard")
   * @returns DiceRoll result with individual rolls and total
   */
  async roll(
    expression: string,
    advantageMode: "none" | "advantage" | "disadvantage" = "none",
    randomSourceType: RandomSourceType = "standard",
  ): Promise<DiceRoll> {
    // Parse expression
    const parsed = this.parser.parse(expression);
    if (!parsed.isValid) {
      throw new ValidationError(
        parsed.errors?.join("; ") || "Invalid dice notation",
      );
    }

    // Create random source and roller
    const randomSource = new RandomSource(randomSourceType);
    const roller = new DiceRoller(randomSource);

    // Roll all components
    const results = roller.rollAll(parsed.components, advantageMode);

    // Calculate total
    const total = results.reduce((sum, result) => sum + result.value, 0);

    // Create DiceRoll object
    const diceRoll: DiceRoll = {
      id: uuidv4(),
      expression: parsed.normalized,
      results,
      total,
      timestamp: new Date(),
      advantageMode,
      randomSourceType,
    };

    // Persist if repository is available (don't fail if database is unavailable)
    if (this.repository) {
      try {
        await this.repository.save(diceRoll);
      } catch (error) {
        // Log but don't fail - database persistence is optional for MVP
        console.warn(
          "Failed to persist dice roll to database:",
          error instanceof Error ? error.message : "Unknown error",
        );
      }
    }

    return diceRoll;
  }
}
