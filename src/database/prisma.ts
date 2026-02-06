/**
 * Prisma Client Singleton
 * Ensures only one instance is created for the application lifecycle
 */
import { PrismaClient } from "@prisma/client";

let prisma: PrismaClient;

/**
 * Get or create Prisma Client instance
 * In development, prevents hot-reload from creating multiple instances
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log:
        process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return prisma;
}

/**
 * Disconnect Prisma Client
 * Should be called on application shutdown
 */
export async function disconnectPrisma(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
  }
}
