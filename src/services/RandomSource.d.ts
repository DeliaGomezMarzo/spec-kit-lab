import { RandomSourceType } from '../models/RandomSourceConfig';
export declare class RandomSource {
    private type;
    constructor(type?: RandomSourceType);
    /**
     * Roll a die with the specified number of sides
     * @param sides - Number of sides on the die
     * @returns Random integer between 1 and sides (inclusive)
     */
    roll(sides: number): number;
    /**
     * Get the type of random source
     * @returns The random source type
     */
    getType(): RandomSourceType;
}
//# sourceMappingURL=RandomSource.d.ts.map