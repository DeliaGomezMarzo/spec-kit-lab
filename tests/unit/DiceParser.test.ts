/**
 * Unit tests for DiceParser
 * Tests basic dice notation parsing (e.g., "2d6", "1d20")
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import { DiceParser } from "../../src/services/DiceParser";

describe("DiceParser - Basic Notation", () => {
  let parser: DiceParser;

  beforeEach(() => {
    parser = new DiceParser();
  });

  describe("Valid basic notation", () => {
    test('should parse "2d6" correctly', () => {
      const result = parser.parse("2d6");
      expect(result.isValid).toBe(true);
      expect(result.components).toHaveLength(1);
      expect(result.components[0].type).toBe("dice");
      expect(result.components[0].count).toBe(2);
      expect(result.components[0].sides).toBe(6);
      expect(result.components[0].notation).toBe("2d6");
    });

    test('should parse "1d20" correctly', () => {
      const result = parser.parse("1d20");
      expect(result.isValid).toBe(true);
      expect(result.components).toHaveLength(1);
      expect(result.components[0].count).toBe(1);
      expect(result.components[0].sides).toBe(20);
    });

    test('should parse "3d8" correctly', () => {
      const result = parser.parse("3d8");
      expect(result.isValid).toBe(true);
      expect(result.components).toHaveLength(1);
      expect(result.components[0].count).toBe(3);
      expect(result.components[0].sides).toBe(8);
    });

    test("should handle case insensitivity (2D6 same as 2d6)", () => {
      const result = parser.parse("2D6");
      expect(result.isValid).toBe(true);
      expect(result.components[0].notation).toBe("2d6");
    });

    test("should handle whitespace in expression", () => {
      const result = parser.parse(" 2d6 ");
      expect(result.isValid).toBe(true);
      expect(result.normalized).toBe("2d6");
    });
  });

  describe("Invalid notation", () => {
    test('should reject "abc" as invalid', () => {
      const result = parser.parse("abc");
      expect(result.isValid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors!.length).toBeGreaterThan(0);
    });

    test("should reject empty string", () => {
      const result = parser.parse("");
      expect(result.isValid).toBe(false);
    });

    test("should reject expression with only operator", () => {
      const result = parser.parse("+");
      expect(result.isValid).toBe(false);
    });

    test('should reject malformed notation like "d6" (missing count)', () => {
      const result = parser.parse("d6");
      expect(result.isValid).toBe(false);
    });

    test('should reject malformed notation like "2d" (missing sides)', () => {
      const result = parser.parse("2d");
      expect(result.isValid).toBe(false);
    });
  });

  describe("Edge cases", () => {
    test('should reject "0d6" (zero dice)', () => {
      const result = parser.parse("0d6");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Cannot roll zero dice");
    });

    test("should reject negative dice count", () => {
      const result = parser.parse("-2d6");
      expect(result.isValid).toBe(false);
    });

    test('should reject zero-sided dice "2d0"', () => {
      const result = parser.parse("2d0");
      expect(result.isValid).toBe(false);
    });

    test("should enforce MAX_DICE limit (1000)", () => {
      const result = parser.parse("1001d6");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Too many dice. Maximum is 1000");
    });

    test("should enforce MAX_SIDES limit (1000000)", () => {
      const result = parser.parse("2d1000001");
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Too many sides. Maximum is 1000000");
    });

    test("should enforce MAX_EXPRESSION_LENGTH limit (1000 chars)", () => {
      const longExpression = "1d6" + "+1".repeat(500); // Creates expression >1000 chars
      const result = parser.parse(longExpression);
      expect(result.isValid).toBe(false);
    });
  });
});
