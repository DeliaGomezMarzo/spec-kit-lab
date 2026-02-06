/**
 * Server entry point
 * Starts the Express server and connects to the database
 */
import dotenv from "dotenv";
import { createApp } from "./app";
import { disconnectPrisma } from "./database/prisma";

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Create Express app
const app = createApp();

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Dice Rolling Engine running in ${NODE_ENV} mode`);
  console.log(`📡 Server listening on port ${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  if (NODE_ENV === "development") {
    console.log(`📚 API Docs (coming soon): http://localhost:${PORT}/docs`);
  }
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(async () => {
    console.log("HTTP server closed");
    await disconnectPrisma();
    console.log("Database connections closed");
    process.exit(0);
  });
});

process.on("SIGINT", async () => {
  console.log("SIGINT signal received: closing HTTP server");
  server.close(async () => {
    console.log("HTTP server closed");
    await disconnectPrisma();
    console.log("Database connections closed");
    process.exit(0);
  });
});

export { app, server };
