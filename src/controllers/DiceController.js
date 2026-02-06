"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiceController = void 0;
/**
 * DiceController - REST API endpoints for dice rolling
 * Uses @tsoa decorators for automatic OpenAPI generation
 */
const tsoa_1 = require("tsoa");
const DiceService_1 = require("../services/DiceService");
const DiceRollRepository_1 = require("../repositories/DiceRollRepository");
const client_1 = require("@prisma/client");
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
let DiceController = class DiceController extends tsoa_1.Controller {
    service;
    constructor() {
        super();
        const prisma = new client_1.PrismaClient();
        const repository = new DiceRollRepository_1.DiceRollRepository(prisma);
        this.service = new DiceService_1.DiceService(repository);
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
    async rollDice(requestBody) {
        const { expression, advantageMode = 'none', randomSourceType = 'standard' } = requestBody;
        if (!expression || expression.trim().length === 0) {
            throw new errors_1.ValidationError('Expression is required');
        }
        const result = await this.service.roll(expression, advantageMode, randomSourceType);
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
    async getRollById(id) {
        const prisma = new client_1.PrismaClient();
        const repository = new DiceRollRepository_1.DiceRollRepository(prisma);
        const roll = await repository.findById(id);
        if (!roll) {
            throw new errors_1.NotFoundError(constants_1.ERROR_MESSAGES.ROLL_NOT_FOUND);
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
    async getRollHistory(limit = 10, offset = 0) {
        if (limit < 1 || limit > 100) {
            throw new errors_1.ValidationError('Limit must be between 1 and 100');
        }
        if (offset < 0) {
            throw new errors_1.ValidationError('Offset must be 0 or greater');
        }
        const prisma = new client_1.PrismaClient();
        const repository = new DiceRollRepository_1.DiceRollRepository(prisma);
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
};
exports.DiceController = DiceController;
__decorate([
    (0, tsoa_1.Post)('roll'),
    (0, tsoa_1.SuccessResponse)('200', 'Success'),
    (0, tsoa_1.Response)('400', 'Validation Error'),
    __param(0, (0, tsoa_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiceController.prototype, "rollDice", null);
__decorate([
    (0, tsoa_1.Get)('history/{id}'),
    (0, tsoa_1.SuccessResponse)('200', 'Success'),
    (0, tsoa_1.Response)('404', 'Not Found'),
    __param(0, (0, tsoa_1.Path)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DiceController.prototype, "getRollById", null);
__decorate([
    (0, tsoa_1.Get)('history'),
    (0, tsoa_1.SuccessResponse)('200', 'Success'),
    __param(0, (0, tsoa_1.Query)()),
    __param(1, (0, tsoa_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], DiceController.prototype, "getRollHistory", null);
exports.DiceController = DiceController = __decorate([
    (0, tsoa_1.Route)('api/dice'),
    (0, tsoa_1.Tags)('Dice Rolling'),
    __metadata("design:paramtypes", [])
], DiceController);
//# sourceMappingURL=DiceController.js.map