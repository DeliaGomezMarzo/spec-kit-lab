"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiceRollRepository = void 0;
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
class DiceRollRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Save a dice roll to the database
     * @param diceRoll - The dice roll to save
     * @returns The saved dice roll
     */
    async save(diceRoll) {
        try {
            const saved = await this.prisma.diceRoll.create({
                data: {
                    id: diceRoll.id,
                    expression: diceRoll.expression,
                    results: diceRoll.results, // Prisma handles JSON serialization
                    total: diceRoll.total,
                    timestamp: diceRoll.timestamp,
                    advantageMode: diceRoll.advantageMode,
                    randomSourceType: diceRoll.randomSourceType,
                    metadata: diceRoll.metadata,
                },
            });
            return {
                ...saved,
                results: saved.results,
                metadata: saved.metadata,
            };
        }
        catch (error) {
            console.error('Failed to save dice roll:', error);
            throw new errors_1.ServerError(constants_1.ERROR_MESSAGES.DATABASE_ERROR);
        }
    }
    /**
     * Find a dice roll by ID
     * @param id - The dice roll ID (UUID)
     * @returns The dice roll or null if not found
     */
    async findById(id) {
        try {
            const roll = await this.prisma.diceRoll.findUnique({
                where: { id },
            });
            if (!roll) {
                return null;
            }
            return {
                ...roll,
                results: roll.results,
                metadata: roll.metadata,
            };
        }
        catch (error) {
            console.error('Failed to find dice roll:', error);
            throw new errors_1.ServerError(constants_1.ERROR_MESSAGES.DATABASE_ERROR);
        }
    }
    /**
     * Find many dice rolls with pagination
     * @param limit - Maximum number of results (default: 10)
     * @param offset - Number of results to skip (default: 0)
     * @returns Array of dice rolls
     */
    async findMany(limit = 10, offset = 0) {
        try {
            const rolls = await this.prisma.diceRoll.findMany({
                take: limit,
                skip: offset,
                orderBy: {
                    timestamp: 'desc',
                },
            });
            return rolls.map((roll) => ({
                ...roll,
                results: roll.results,
                metadata: roll.metadata,
            }));
        }
        catch (error) {
            console.error('Failed to find dice rolls:', error);
            throw new errors_1.ServerError(constants_1.ERROR_MESSAGES.DATABASE_ERROR);
        }
    }
}
exports.DiceRollRepository = DiceRollRepository;
//# sourceMappingURL=DiceRollRepository.js.map