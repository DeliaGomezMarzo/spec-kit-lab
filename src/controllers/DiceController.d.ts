/**
 * DiceController - REST API endpoints for dice rolling
 * Uses @tsoa decorators for automatic OpenAPI generation
 */
import { Controller } from 'tsoa';
import { RandomSourceType } from '../models/RandomSourceConfig';
interface DiceRollRequest {
    expression: string;
    advantageMode?: 'none' | 'advantage' | 'disadvantage';
    randomSourceType?: RandomSourceType;
}
interface DiceRollResponse {
    id: string;
    expression: string;
    results: Array<{
        type: 'dice' | 'modifier';
        notation?: string;
        rolls?: number[];
        value: number;
        isAdvantage?: boolean;
        isDisadvantage?: boolean;
    }>;
    total: number;
    timestamp: string;
    advantageMode: 'none' | 'advantage' | 'disadvantage';
    randomSourceType: RandomSourceType;
    metadata?: Record<string, unknown>;
}
export declare class DiceController extends Controller {
    private service;
    constructor();
    /**
     * Roll dice based on expression
     * @summary Roll dice using standard notation
     * @param requestBody - Dice roll request with expression and optional parameters
     * @returns DiceRoll result with individual rolls and total
     * @example requestBody {
     *   "expression":"2d6"
     * }
     * @example requestBody {
     *   "expression": "1d20+5",
     *   "advantageMode": "advantage",
     *   "randomSourceType": "cryptographic"
     * }
     */
    rollDice(requestBody: DiceRollRequest): Promise<DiceRollResponse>;
    /**
     * Get a dice roll by ID
     * @summary Retrieve a specific dice roll by its ID
     * @param id - The dice roll ID (UUID)
     * @returns DiceRoll object
     */
    getRollById(id: string): Promise<DiceRollResponse>;
    /**
     * Get roll history with pagination
     * @summary List all dice rolls with pagination
     * @param limit - Maximum number of results (1-100, default: 10)
     * @param offset - Number of results to skip (default: 0)
     * @returns Array of DiceRoll objects
     */
    getRollHistory(limit?: number, offset?: number): Promise<DiceRollResponse[]>;
}
export {};
//# sourceMappingURL=DiceController.d.ts.map