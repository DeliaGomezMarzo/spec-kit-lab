/**
 * DiceRoller - Rolls dice and produces results
 * Uses RandomSource for generating random numbers
 */
import { DiceComponent } from '../models/DiceComponent';
import { RollResult } from '../models/RollResult';
import { RandomSource } from './RandomSource';
export declare class DiceRoller {
    private randomSource;
    constructor(randomSource: RandomSource);
    /**
     * Roll dice for a single component
     * @param component - The dice component to roll
     * @param advantageMode - Optional advantage/disadvantage mode
     * @returns RollResult with individual rolls and total
     */
    roll(component: DiceComponent, advantageMode?: 'none' | 'advantage' | 'disadvantage'): RollResult;
    /**
     * Roll multiple components and combine results
     * @param components - Array of dice components
     * @param advantageMode - Optional advantage/disadvantage mode
     * @returns Array of RollResults
     */
    rollAll(components: DiceComponent[], advantageMode?: 'none' | 'advantage' | 'disadvantage'): RollResult[];
}
//# sourceMappingURL=DiceRoller.d.ts.map