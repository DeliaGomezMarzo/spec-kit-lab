/**
 * DiceRollRepository - Handles database persistence for dice rolls
 * Uses Prisma Client for database operations
 */
import { PrismaClient } from "@prisma/client";
import { DiceRoll } from "../models/DiceRoll";
import { ServerError } from "../utils/errors";
import { ERROR_MESSAGES } from "../utils/constants";

export class DiceRollRepository {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Save a dice roll to the database
   * @param diceRoll - The dice roll to save
   * @returns The saved dice roll
   */
  async save(diceRoll: DiceRoll): Promise<DiceRoll> {
    try {
      const saved = await this.prisma.diceRoll.create({
        data: {
          id: diceRoll.id,
          expression: diceRoll.expression,
          results: diceRoll.results as any, // Prisma handles JSON serialization
          total: diceRoll.total,
          timestamp: diceRoll.timestamp,
          advantageMode: diceRoll.advantageMode,
          randomSourceType: diceRoll.randomSourceType,
          metadata: diceRoll.metadata as any,
        },
      });

      return {
        ...saved,
        results: saved.results as any,
        metadata: saved.metadata as any,
        advantageMode: saved.advantageMode as
          | "none"
          | "advantage"
          | "disadvantage",
        randomSourceType: saved.randomSourceType as
          | "standard"
          | "cryptographic",
      };
    } catch (error) {
      console.error("Failed to save dice roll:", error);
      throw new ServerError(ERROR_MESSAGES.DATABASE_ERROR);
    }
  }

  /**
   * Find a dice roll by ID
   * @param id - The dice roll ID (UUID)
   * @returns The dice roll or null if not found
   */
  async findById(id: string): Promise<DiceRoll | null> {
    try {
      const roll = await this.prisma.diceRoll.findUnique({
        where: { id },
      });

      if (!roll) {
        return null;
      }

      return {
        ...roll,
        results: roll.results as any,
        metadata: roll.metadata as any,
        advantageMode: roll.advantageMode as
          | "none"
          | "advantage"
          | "disadvantage",
        randomSourceType: roll.randomSourceType as "standard" | "cryptographic",
      };
    } catch (error) {
      console.error("Failed to find dice roll:", error);
      throw new ServerError(ERROR_MESSAGES.DATABASE_ERROR);
    }
  }

  /**
   * Find many dice rolls with pagination
   * @param limit - Maximum number of results (default: 10)
   * @param offset - Number of results to skip (default: 0)
   * @returns Array of dice rolls
   */
  async findMany(limit: number = 10, offset: number = 0): Promise<DiceRoll[]> {
    try {
      const rolls = await this.prisma.diceRoll.findMany({
        take: limit,
        skip: offset,
        orderBy: {
          timestamp: "desc",
        },
      });

      return rolls.map((roll) => ({
        ...roll,
        results: roll.results as any,
        metadata: roll.metadata as any,
        advantageMode: roll.advantageMode as
          | "none"
          | "advantage"
          | "disadvantage",
        randomSourceType: roll.randomSourceType as "standard" | "cryptographic",
      }));
    } catch (error) {
      console.error("Failed to find dice rolls:", error);
      throw new ServerError(ERROR_MESSAGES.DATABASE_ERROR);
    }
  }
}
