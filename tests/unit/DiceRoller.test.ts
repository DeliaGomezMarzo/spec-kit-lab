/**
 * Unit tests for DiceRoller
 * Tests basic dice rolling mechanics
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import { DiceRoller } from "../../src/services/DiceRoller";
import { RandomSource } from "../../src/services/RandomSource";
import { DiceComponent } from "../../src/models/DiceComponent";

describe("DiceRoller - Basic Rolling", () => {
  let roller: DiceRoller;
  let randomSource: RandomSource;

  beforeEach(() => {
    randomSource = new RandomSource("standard");
    roller = new DiceRoller(randomSource);
  });

  describe("Rolling dice groups", () => {
    test("should roll 2d6 and return result within range 2-12", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 2,
        sides: 6,
        notation: "2d6",
      };

      const result = roller.roll(component);

      expect(result.type).toBe("dice");
      expect(result.notation).toBe("2d6");
      expect(result.rolls).toHaveLength(2);
      expect(result.value).toBeGreaterThanOrEqual(2);
      expect(result.value).toBeLessThanOrEqual(12);

      // Each individual roll should be within 1-6
      result.rolls!.forEach((roll) => {
        expect(roll).toBeGreaterThanOrEqual(1);
        expect(roll).toBeLessThanOrEqual(6);
      });
    });

    test("should roll 1d20 and return result within range 1-20", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 1,
        sides: 20,
        notation: "1d20",
      };

      const result = roller.roll(component);

      expect(result.rolls).toHaveLength(1);
      expect(result.value).toBeGreaterThanOrEqual(1);
      expect(result.value).toBeLessThanOrEqual(20);
    });

    test("should roll 3d8 and return correct count of dice", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 3,
        sides: 8,
        notation: "3d8",
      };

      const result = roller.roll(component);

      expect(result.rolls).toHaveLength(3);
      expect(result.value).toBeGreaterThanOrEqual(3);
      expect(result.value).toBeLessThanOrEqual(24);
    });

    test("should calculate correct subtotal (sum of individual rolls)", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 2,
        sides: 6,
        notation: "2d6",
      };

      const result = roller.roll(component);

      // Verify subtotal equals sum of individual rolls
      const expectedSum = result.rolls!.reduce((sum, roll) => sum + roll, 0);
      expect(result.value).toBe(expectedSum);
    });
  });

  describe("Statistical distribution", () => {
    test("should produce varied results over multiple rolls (not always same)", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 1,
        sides: 6,
        notation: "1d6",
      };

      const results = new Set<number>();
      for (let i = 0; i < 20; i++) {
        const result = roller.roll(component);
        results.add(result.value);
      }

      // Should see at least 3 different values in 20 rolls (very likely with fair dice)
      expect(results.size).toBeGreaterThanOrEqual(3);
    });

    test("should never roll outside valid range", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 10,
        sides: 20,
        notation: "10d20",
      };

      for (let i = 0; i < 100; i++) {
        const result = roller.roll(component);
        expect(result.value).toBeGreaterThanOrEqual(10);
        expect(result.value).toBeLessThanOrEqual(200);

        result.rolls!.forEach((roll) => {
          expect(roll).toBeGreaterThanOrEqual(1);
          expect(roll).toBeLessThanOrEqual(20);
        });
      }
    });
  });

  describe("Edge cases", () => {
    test("should handle rolling 1d1 (always returns 1)", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 1,
        sides: 1,
        notation: "1d1",
      };

      const result = roller.roll(component);

      expect(result.value).toBe(1);
      expect(result.rolls).toEqual([1]);
    });

    test("should handle large number of dice (100d6)", () => {
      const component: DiceComponent = {
        type: "dice",
        count: 100,
        sides: 6,
        notation: "100d6",
      };

      const result = roller.roll(component);

      expect(result.rolls).toHaveLength(100);
      expect(result.value).toBeGreaterThanOrEqual(100);
      expect(result.value).toBeLessThanOrEqual(600);
    });
  });
});
