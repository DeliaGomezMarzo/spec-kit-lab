"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RandomSource = void 0;
/**
 * RandomSource - Provides random number generation for dice rolling
 * Supports both standard (Math.random) and cryptographic (crypto.randomInt) modes
 */
const crypto_1 = require("crypto");
class RandomSource {
    type;
    constructor(type = 'standard') {
        this.type = type;
    }
    /**
     * Roll a die with the specified number of sides
     * @param sides - Number of sides on the die
     * @returns Random integer between 1 and sides (inclusive)
     */
    roll(sides) {
        if (this.type === 'cryptographic') {
            // Use Node.js crypto module for cryptographically secure randomness
            return (0, crypto_1.randomInt)(1, sides + 1); // randomInt is exclusive of upper bound
        }
        else {
            // Use standard Math.random()
            return Math.floor(Math.random() * sides) + 1;
        }
    }
    /**
     * Get the type of random source
     * @returns The random source type
     */
    getType() {
        return this.type;
    }
}
exports.RandomSource = RandomSource;
//# sourceMappingURL=RandomSource.js.map