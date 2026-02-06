/**
 * Unit tests for DiceService
 * Tests integration of parser + roller workflow
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import { DiceService } from "../../src/services/DiceService";

describe("DiceService - Basic Integration", () => {
  let service: DiceService;

  beforeEach(() => {
    service = new DiceService();
  });

  describe("Parse and roll workflow", () => {
    test('should parse and roll "2d6" successfully', async () => {
      const result = await service.roll("2d6");

      expect(result.expression).toBe("2d6");
      expect(result.total).toBeGreaterThanOrEqual(2);
      expect(result.total).toBeLessThanOrEqual(12);
      expect(result.results).toHaveLength(1);
      expect(result.results[0].type).toBe("dice");
      expect(result.results[0].notation).toBe("2d6");
      expect(result.results[0].rolls).toHaveLength(2);
    });

    test('should parse and roll "1d20" successfully', async () => {
      const result = await service.roll("1d20");

      expect(result.expression).toBe("1d20");
      expect(result.total).toBeGreaterThanOrEqual(1);
      expect(result.total).toBeLessThanOrEqual(20);
      expect(result.results[0].rolls).toHaveLength(1);
    });

    test("should include timestamp in result", async () => {
      const before = new Date();
      const result = await service.roll("2d6");
      const after = new Date();

      expect(result.timestamp).toBeInstanceOf(Date);
      expect(result.timestamp.getTime()).toBeGreaterThanOrEqual(
        before.getTime(),
      );
      expect(result.timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
    });

    test('should include advantageMode="none" by default', async () => {
      const result = await service.roll("2d6");
      expect(result.advantageMode).toBe("none");
    });

    test('should include randomSourceType="standard" by default', async () => {
      const result = await service.roll("2d6");
      expect(result.randomSourceType).toBe("standard");
    });

    test("should generate unique ID for each roll", async () => {
      const result1 = await service.roll("2d6");
      const result2 = await service.roll("2d6");

      expect(result1.id).toBeDefined();
      expect(result2.id).toBeDefined();
      expect(result1.id).not.toBe(result2.id);
    });
  });

  describe("Error handling", () => {
    test("should throw ValidationError for invalid notation", async () => {
      await expect(service.roll("invalid")).rejects.toThrow(
        "Invalid dice notation",
      );
    });

    test("should throw ValidationError for empty expression", async () => {
      await expect(service.roll("")).rejects.toThrow();
    });

    test("should throw ValidationError for too many dice", async () => {
      await expect(service.roll("1001d6")).rejects.toThrow("Too many dice");
    });

    test("should throw ValidationError for too many sides", async () => {
      await expect(service.roll("2d1000001")).rejects.toThrow("Too many sides");
    });

    test("should throw ValidationError for zero dice", async () => {
      await expect(service.roll("0d6")).rejects.toThrow(
        "Cannot roll zero dice",
      );
    });

    test("should handle whitespace gracefully", async () => {
      const result = await service.roll("  2d6  ");
      expect(result.expression).toBe("2d6");
      expect(result.total).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Multiple rolls independence", () => {
    test("should produce different results for same expression", async () => {
      const results = await Promise.all([
        service.roll("1d20"),
        service.roll("1d20"),
        service.roll("1d20"),
        service.roll("1d20"),
        service.roll("1d20"),
      ]);

      const values = new Set(results.map((r) => r.total));
      // Should see at least 2 different values in 5 rolls (extremely likely)
      expect(values.size).toBeGreaterThanOrEqual(2);
    });
  });
});
