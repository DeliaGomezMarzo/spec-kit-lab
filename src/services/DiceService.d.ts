import { DiceRoll } from '../models/DiceRoll';
import { DiceRollRepository } from '../repositories/DiceRollRepository';
import { RandomSourceType } from '../models/RandomSourceConfig';
export declare class DiceService {
    private parser;
    private repository?;
    constructor(repository?: DiceRollRepository);
    /**
     * Roll dice based on expression
     * @param expression - Dice notation expression (e.g., "2d6", "1d20+5")
     * @param advantageMode - Advantage/disadvantage mode (default: "none")
     * @param randomSourceType - Random source type (default: "standard")
     * @returns DiceRoll result with individual rolls and total
     */
    roll(expression: string, advantageMode?: 'none' | 'advantage' | 'disadvantage', randomSourceType?: RandomSourceType): Promise<DiceRoll>;
}
//# sourceMappingURL=DiceService.d.ts.map