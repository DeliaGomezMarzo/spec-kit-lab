"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiceService = void 0;
/**
 * DiceService - Orchestrates dice rolling workflow
 * Coordinates parsing, rolling, and persistence
 */
const uuid_1 = require("uuid");
const DiceParser_1 = require("./DiceParser");
const DiceRoller_1 = require("./DiceRoller");
const RandomSource_1 = require("./RandomSource");
const errors_1 = require("../utils/errors");
class DiceService {
    parser;
    repository;
    constructor(repository) {
        this.parser = new DiceParser_1.DiceParser();
        this.repository = repository;
    }
    /**
     * Roll dice based on expression
     * @param expression - Dice notation expression (e.g., "2d6", "1d20+5")
     * @param advantageMode - Advantage/disadvantage mode (default: "none")
     * @param randomSourceType - Random source type (default: "standard")
     * @returns DiceRoll result with individual rolls and total
     */
    async roll(expression, advantageMode = 'none', randomSourceType = 'standard') {
        // Parse expression
        const parsed = this.parser.parse(expression);
        if (!parsed.isValid) {
            throw new errors_1.ValidationError(parsed.errors?.join('; ') || 'Invalid dice notation');
        }
        // Create random source and roller
        const randomSource = new RandomSource_1.RandomSource(randomSourceType);
        const roller = new DiceRoller_1.DiceRoller(randomSource);
        // Roll all components
        const results = roller.rollAll(parsed.components, advantageMode);
        // Calculate total
        const total = results.reduce((sum, result) => sum + result.value, 0);
        // Create DiceRoll object
        const diceRoll = {
            id: (0, uuid_1.v4)(),
            expression: parsed.normalized,
            results,
            total,
            timestamp: new Date(),
            advantageMode,
            randomSourceType,
        };
        // Persist if repository is available
        if (this.repository) {
            await this.repository.save(diceRoll);
        }
        return diceRoll;
    }
}
exports.DiceService = DiceService;
//# sourceMappingURL=DiceService.js.map