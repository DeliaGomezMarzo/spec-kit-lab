/**
 * DiceRollRepository - Handles database persistence for dice rolls
 * Uses Prisma Client for database operations
 */
import { PrismaClient } from '@prisma/client';
import { DiceRoll } from '../models/DiceRoll';
export declare class DiceRollRepository {
    private prisma;
    constructor(prisma: PrismaClient);
    /**
     * Save a dice roll to the database
     * @param diceRoll - The dice roll to save
     * @returns The saved dice roll
     */
    save(diceRoll: DiceRoll): Promise<DiceRoll>;
    /**
     * Find a dice roll by ID
     * @param id - The dice roll ID (UUID)
     * @returns The dice roll or null if not found
     */
    findById(id: string): Promise<DiceRoll | null>;
    /**
     * Find many dice rolls with pagination
     * @param limit - Maximum number of results (default: 10)
     * @param offset - Number of results to skip (default: 0)
     * @returns Array of dice rolls
     */
    findMany(limit?: number, offset?: number): Promise<DiceRoll[]>;
}
//# sourceMappingURL=DiceRollRepository.d.ts.map