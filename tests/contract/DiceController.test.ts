/**
 * Contract tests for DiceController
 * Tests HTTP API contracts per OpenAPI specification
 * TDD: Write tests FIRST, ensure they FAIL before implementation
 */
import request from "supertest";
import { createApp } from "../../src/app";
import { Application } from "express";
import { PrismaClient } from "@prisma/client";

describe("DiceController - POST /api/dice/roll - Basic Rolling", () => {
  let app: Application;
  let prisma: PrismaClient;

  beforeAll(() => {
    app = createApp();
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test data
    await prisma.diceRoll.deleteMany({});
  });

  describe("HTTP 200 Success", () => {
    test('should return 200 with valid roll result for "2d6"', async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "2d6" })
        .expect("Content-Type", /json/)
        .expect(200);

      expect(response.body).toHaveProperty("id");
      expect(response.body).toHaveProperty("expression", "2d6");
      expect(response.body).toHaveProperty("total");
      expect(response.body).toHaveProperty("results");
      expect(response.body).toHaveProperty("timestamp");
      expect(response.body).toHaveProperty("advantageMode", "none");
      expect(response.body).toHaveProperty("randomSourceType", "standard");

      // Validate total is within range
      expect(response.body.total).toBeGreaterThanOrEqual(2);
      expect(response.body.total).toBeLessThanOrEqual(12);

      // Validate results array structure
      expect(Array.isArray(response.body.results)).toBe(true);
      expect(response.body.results).toHaveLength(1);
      expect(response.body.results[0]).toHaveProperty("type", "dice");
      expect(response.body.results[0]).toHaveProperty("notation", "2d6");
      expect(response.body.results[0]).toHaveProperty("rolls");
      expect(response.body.results[0]).toHaveProperty("value");
      expect(response.body.results[0].rolls).toHaveLength(2);
    });

    test('should return 200 for "1d20"', async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "1d20" })
        .expect(200);

      expect(response.body.expression).toBe("1d20");
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(response.body.total).toBeLessThanOrEqual(20);
      expect(response.body.results[0].rolls).toHaveLength(1);
    });

    test('should return 200 for "3d8"', async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "3d8" })
        .expect(200);

      expect(response.body.expression).toBe("3d8");
      expect(response.body.results[0].rolls).toHaveLength(3);
    });

    test("should include valid UUID in id field", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "2d6" })
        .expect(200);

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(response.body.id).toMatch(uuidRegex);
    });

    test("should include ISO 8601 timestamp", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "2d6" })
        .expect(200);

      const timestamp = new Date(response.body.timestamp);
      expect(timestamp.toISOString()).toBe(response.body.timestamp);
    });
  });

  describe("HTTP 400 Bad Request", () => {
    test("should return 400 for invalid notation", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "invalid" })
        .expect("Content-Type", /json/)
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body).toHaveProperty("message");
      expect(response.body.message).toContain("Invalid");
    });

    test("should return 400 for empty expression", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "" })
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });

    test("should return 400 for missing expression field", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({})
        .expect(400);

      expect(response.body.error).toBe("Validation Error");
    });

    test("should return 400 for too many dice (>1000)", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "1001d6" })
        .expect(400);

      expect(response.body.message).toContain("Too many dice");
    });

    test("should return 400 for too many sides (>1000000)", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "2d1000001" })
        .expect(400);

      expect(response.body.message).toContain("Too many sides");
    });

    test("should return 400 for zero dice", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "0d6" })
        .expect(400);

      expect(response.body.message).toContain("zero dice");
    });
  });

  describe("Schema validation", () => {
    test("should validate response schema matches OpenAPI spec", async () => {
      const response = await request(app)
        .post("/api/dice/roll")
        .send({ expression: "2d6" })
        .expect(200);

      // Validate required fields
      const requiredFields = [
        "id",
        "expression",
        "results",
        "total",
        "timestamp",
        "advantageMode",
        "randomSourceType",
      ];
      requiredFields.forEach((field) => {
        expect(response.body).toHaveProperty(field);
      });

      // Validate field types
      expect(typeof response.body.id).toBe("string");
      expect(typeof response.body.expression).toBe("string");
      expect(Array.isArray(response.body.results)).toBe(true);
      expect(typeof response.body.total).toBe("number");
      expect(typeof response.body.timestamp).toBe("string");
      expect(typeof response.body.advantageMode).toBe("string");
      expect(typeof response.body.randomSourceType).toBe("string");
    });
  });
});
