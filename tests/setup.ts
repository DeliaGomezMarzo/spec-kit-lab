// Test setup file for Jest
// This file runs before each test suite

// Set test environment variables
process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://test:test@localhost:5432/dice_engine_test";
process.env.PORT = "3001";
process.env.LOG_LEVEL = "error";

// Global test utilities can be added here
