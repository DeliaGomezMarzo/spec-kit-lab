/**
 * DiceController - REST API endpoints for dice rolling
 * Uses @tsoa decorators for automatic OpenAPI generation
 */
import {
  Body,
  Controller,
  Get,
  Path,
  Post,
  Query,
  Route,
  Tags,
  SuccessResponse,
  Response,
} from "tsoa";
import { DiceService } from "../services/DiceService";
import { DiceRollRepository } from "../repositories/DiceRollRepository";
import { getPrismaClient } from "../database/prisma";
import { RandomSourceType } from "../models/RandomSourceConfig";
import { ValidationError, NotFoundError } from "../utils/errors";
import { ERROR_MESSAGES } from "../utils/constants";

// Request/Response interfaces for OpenAPI generation
interface DiceRollRequest {
  expression: string;
  advantageMode?: "none" | "advantage" | "disadvantage";
  randomSourceType?: RandomSourceType;
}

interface DiceRollResponse {
  id: string;
  expression: string;
  results: Array<{
    type: "dice" | "modifier";
    notation?: string;
    rolls?: number[];
    value: number;
    isAdvantage?: boolean;
    isDisadvantage?: boolean;
  }>;
  total: number;
  timestamp: string;
  advantageMode: "none" | "advantage" | "disadvantage";
  randomSourceType: RandomSourceType;
  metadata?: Record<string, unknown>;
}

interface ErrorResponse {
  error: string;
  message: string;
}

@Route("api/dice")
@Tags("Dice Rolling")
export class DiceController extends Controller {
  private service: DiceService;

  constructor() {
    super();
    const prisma = getPrismaClient();
    const repository = new DiceRollRepository(prisma);
    this.service = new DiceService(repository);
  }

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
  @Post("roll")
  @SuccessResponse("200", "Success")
  @Response<ErrorResponse>("400", "Validation Error")
  public async rollDice(
    @Body() requestBody: DiceRollRequest,
  ): Promise<DiceRollResponse> {
    const {
      expression,
      advantageMode = "none",
      randomSourceType = "standard",
    } = requestBody;

    if (!expression || expression.trim().length === 0) {
      throw new ValidationError("Expression is required");
    }

    const result = await this.service.roll(
      expression,
      advantageMode,
      randomSourceType,
    );

    return {
      id: result.id,
      expression: result.expression,
      results: result.results,
      total: result.total,
      timestamp: result.timestamp.toISOString(),
      advantageMode: result.advantageMode,
      randomSourceType: result.randomSourceType,
      metadata: result.metadata,
    };
  }

  /**
   * Get a dice roll by ID
   * @summary Retrieve a specific dice roll by its ID
   * @param id - The dice roll ID (UUID)
   * @returns DiceRoll object
   */
  @Get("history/{id}")
  @SuccessResponse("200", "Success")
  @Response<ErrorResponse>("404", "Not Found")
  public async getRollById(@Path() id: string): Promise<DiceRollResponse> {
    const prisma = getPrismaClient();
    const repository = new DiceRollRepository(prisma);

    const roll = await repository.findById(id);

    if (!roll) {
      throw new NotFoundError(ERROR_MESSAGES.ROLL_NOT_FOUND);
    }

    return {
      id: roll.id,
      expression: roll.expression,
      results: roll.results,
      total: roll.total,
      timestamp: roll.timestamp.toISOString(),
      advantageMode: roll.advantageMode,
      randomSourceType: roll.randomSourceType,
      metadata: roll.metadata,
    };
  }

  /**
   * Get roll history with pagination
   * @summary List all dice rolls with pagination
   * @param limit - Maximum number of results (1-100, default: 10)
   * @param offset - Number of results to skip (default: 0)
   * @returns Array of DiceRoll objects
   */
  @Get("history")
  @SuccessResponse("200", "Success")
  public async getRollHistory(
    @Query() limit: number = 10,
    @Query() offset: number = 0,
  ): Promise<DiceRollResponse[]> {
    if (limit < 1 || limit > 100) {
      throw new ValidationError("Limit must be between 1 and 100");
    }
    if (offset < 0) {
      throw new ValidationError("Offset must be 0 or greater");
    }

    const prisma = getPrismaClient();
    const repository = new DiceRollRepository(prisma);

    const rolls = await repository.findMany(limit, offset);

    return rolls.map((roll) => ({
      id: roll.id,
      expression: roll.expression,
      results: roll.results,
      total: roll.total,
      timestamp: roll.timestamp.toISOString(),
      advantageMode: roll.advantageMode,
      randomSourceType: roll.randomSourceType,
      metadata: roll.metadata,
    }));
  }
}
