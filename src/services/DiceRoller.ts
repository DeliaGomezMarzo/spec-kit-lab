/**
 * DiceRoller - Rolls dice and produces results
 * Uses RandomSource for generating random numbers
 */
import { DiceComponent } from "../models/DiceComponent";
import { RollResult } from "../models/RollResult";
import { RandomSource } from "./RandomSource";

export class DiceRoller {
  private randomSource: RandomSource;

  constructor(randomSource: RandomSource) {
    this.randomSource = randomSource;
  }

  /**
   * Roll dice for a single component
   * @param component - The dice component to roll
   * @param _advantageMode - Optional advantage/disadvantage mode (not yet implemented)
   * @returns RollResult with individual rolls and total
   */
  roll(
    component: DiceComponent,
    _advantageMode: "none" | "advantage" | "disadvantage" = "none",
  ): RollResult {
    if (component.type === "modifier") {
      // Modifiers don't roll, just return the value
      return {
        type: "modifier",
        value: component.modifier!,
      };
    }

    // Roll dice
    const { count, sides, notation } = component;
    const rolls: number[] = [];

    for (let i = 0; i < count!; i++) {
      rolls.push(this.randomSource.roll(sides!));
    }

    // Calculate subtotal (sum of all rolls)
    const value = rolls.reduce((sum, roll) => sum + roll, 0);

    return {
      type: "dice",
      notation,
      rolls,
      value,
    };
  }

  /**
   * Roll multiple components and combine results
   * @param components - Array of dice components
   * @param advantageMode - Optional advantage/disadvantage mode
   * @returns Array of RollResults
   */
  rollAll(
    components: DiceComponent[],
    advantageMode: "none" | "advantage" | "disadvantage" = "none",
  ): RollResult[] {
    return components.map((component, index) => {
      // Advantage/disadvantage only applies to first dice component
      const mode = index === 0 ? advantageMode : "none";
      return this.roll(component, mode);
    });
  }
}
