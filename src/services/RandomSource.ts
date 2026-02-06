/**
 * RandomSource - Provides random number generation for dice rolling
 * Supports both standard (Math.random) and cryptographic (crypto.randomInt) modes
 */
import { randomInt } from "crypto";
import { RandomSourceType } from "../models/RandomSourceConfig";

export class RandomSource {
  private type: RandomSourceType;

  constructor(type: RandomSourceType = "standard") {
    this.type = type;
  }

  /**
   * Roll a die with the specified number of sides
   * @param sides - Number of sides on the die
   * @returns Random integer between 1 and sides (inclusive)
   */
  roll(sides: number): number {
    if (this.type === "cryptographic") {
      // Use Node.js crypto module for cryptographically secure randomness
      return randomInt(1, sides + 1); // randomInt is exclusive of upper bound
    } else {
      // Use standard Math.random()
      return Math.floor(Math.random() * sides) + 1;
    }
  }

  /**
   * Get the type of random source
   * @returns The random source type
   */
  getType(): RandomSourceType {
    return this.type;
  }
}
