/**
 * Unit tests for RandomSource
 * Tests standard Math.random() implementation
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import { RandomSource } from "../../src/services/RandomSource";

describe("RandomSource - Standard RNG", () => {
  let randomSource: RandomSource;

  beforeEach(() => {
    randomSource = new RandomSource("standard");
  });

  describe("Basic functionality", () => {
    test("should return number within range [1, sides] for d6", () => {
      for (let i = 0; i < 100; i++) {
        const result = randomSource.roll(6);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(6);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    test("should return number within range [1, sides] for d20", () => {
      for (let i = 0; i < 100; i++) {
        const result = randomSource.roll(20);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(20);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    test("should return 1 for d1 (single-sided die)", () => {
      for (let i = 0; i < 10; i++) {
        const result = randomSource.roll(1);
        expect(result).toBe(1);
      }
    });
  });

  describe("Statistical distribution", () => {
    test("should produce all possible values over many rolls", () => {
      const sides = 6;
      const results = new Set<number>();

      // Roll 1000 times - should see all values 1-6
      for (let i = 0; i < 1000; i++) {
        results.add(randomSource.roll(sides));
      }

      expect(results.size).toBe(6);
      for (let i = 1; i <= sides; i++) {
        expect(results.has(i)).toBe(true);
      }
    });

    test("should have roughly uniform distribution for d6", () => {
      const sides = 6;
      const rolls = 6000;
      const counts = new Array(sides).fill(0);

      for (let i = 0; i < rolls; i++) {
        const result = randomSource.roll(sides);
        counts[result - 1]++;
      }

      // Each face should appear roughly 1000 times (±20%)
      const expected = rolls / sides;
      const tolerance = expected * 0.2;

      counts.forEach((count) => {
        expect(count).toBeGreaterThan(expected - tolerance);
        expect(count).toBeLessThan(expected + tolerance);
      });
    });

    test("should produce different sequences on different runs", () => {
      const sequence1: number[] = [];
      const sequence2: number[] = [];

      for (let i = 0; i < 10; i++) {
        sequence1.push(randomSource.roll(6));
      }

      // Create new instance
      const randomSource2 = new RandomSource("standard");
      for (let i = 0; i < 10; i++) {
        sequence2.push(randomSource2.roll(6));
      }

      // Sequences should be different (extremely unlikely to be identical)
      expect(sequence1).not.toEqual(sequence2);
    });
  });

  describe("Edge cases", () => {
    test("should handle large number of sides (d100)", () => {
      for (let i = 0; i < 100; i++) {
        const result = randomSource.roll(100);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(100);
      }
    });

    test("should handle very large sided dice (d1000000)", () => {
      const result = randomSource.roll(1000000);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(1000000);
    });
  });

  describe("Source type", () => {
    test('should return "standard" as source type', () => {
      expect(randomSource.getType()).toBe("standard");
    });
  });
});
