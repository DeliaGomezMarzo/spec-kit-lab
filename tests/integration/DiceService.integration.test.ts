/**
 * Integration tests for DiceService with database
 * Tests persistence of rolls via DiceRollRepository
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import { DiceService } from "../../src/services/DiceService";
import { DiceRollRepository } from "../../src/repositories/DiceRollRepository";
import { PrismaClient } from "@prisma/client";

describe("DiceService - Database Integration", () => {
  let service: DiceService;
  let repository: DiceRollRepository;
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = new PrismaClient();
    repository = new DiceRollRepository(prisma);
    service = new DiceService(repository);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test data before each test
    await prisma.diceRoll.deleteMany({});
  });

  describe("Persistence", () => {
    test("should save roll to database when repository is provided", async () => {
      const result = await service.roll("2d6");

      // Verify it was saved
      const saved = await repository.findById(result.id);
      expect(saved).not.toBeNull();
      expect(saved!.id).toBe(result.id);
      expect(saved!.expression).toBe("2d6");
      expect(saved!.total).toBe(result.total);
    });

    test("should retrieve roll by ID", async () => {
      const result = await service.roll("1d20");
      const retrieved = await repository.findById(result.id);

      expect(retrieved).not.toBeNull();
      expect(retrieved!.expression).toBe("1d20");
      expect(retrieved!.results).toHaveLength(1);
      expect(retrieved!.advantageMode).toBe("none");
    });

    test("should persist individual roll results", async () => {
      const result = await service.roll("3d6");
      const retrieved = await repository.findById(result.id);

      expect(retrieved!.results).toHaveLength(1);
      expect(retrieved!.results[0].type).toBe("dice");
      expect(retrieved!.results[0].rolls).toHaveLength(3);
      expect(retrieved!.results[0].notation).toBe("3d6");
    });

    test("should persist timestamp accurately", async () => {
      const before = new Date();
      const result = await service.roll("2d6");
      const after = new Date();

      const retrieved = await repository.findById(result.id);
      expect(retrieved!.timestamp).toBeInstanceOf(Date);
      expect(retrieved!.timestamp.getTime()).toBeGreaterThanOrEqual(
        before.getTime(),
      );
      expect(retrieved!.timestamp.getTime()).toBeLessThanOrEqual(
        after.getTime(),
      );
    });

    test("should return null for non-existent ID", async () => {
      const retrieved = await repository.findById(
        "00000000-0000-0000-0000-000000000000",
      );
      expect(retrieved).toBeNull();
    });
  });

  describe("Multiple rolls persistence", () => {
    test("should save multiple rolls independently", async () => {
      const result1 = await service.roll("2d6");
      const result2 = await service.roll("1d20");
      const result3 = await service.roll("3d8");

      const retrieved1 = await repository.findById(result1.id);
      const retrieved2 = await repository.findById(result2.id);
      const retrieved3 = await repository.findById(result3.id);

      expect(retrieved1!.expression).toBe("2d6");
      expect(retrieved2!.expression).toBe("1d20");
      expect(retrieved3!.expression).toBe("3d8");
    });
  });
});
