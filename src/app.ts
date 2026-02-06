/**
 * Express application setup
 * Configures middleware, routes, and error handling
 */
import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler";
import { performanceLogger } from "./middleware/performanceLogger";
import { RegisterRoutes } from "./generated/routes";

export function createApp(): Application {
  console.log("=== createApp() called ===");
  const app = express();
  console.log("Express app created");

  // Security middleware
  app.use(helmet());

  // CORS configuration
  const corsOrigin = process.env.CORS_ORIGIN?.split(",") || [
    "http://localhost:3000",
  ];
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    }),
  );

  // Request logging
  if (process.env.NODE_ENV !== "test") {
    app.use(
      morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"),
    );
  }

  // Performance monitoring
  app.use(performanceLogger);

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint (basic implementation)
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || "1.0.0",
    });
  });

  // Debug endpoint to show registered routes
  app.get("/api/debug/routes", (_req, res) => {
    const routes: any[] = [];
    app._router.stack.forEach((middleware: any) => {
      if (middleware.route) {
        routes.push({
          path: middleware.route.path,
          methods: Object.keys(middleware.route.methods),
        });
      } else if (middleware.name === "router") {
        middleware.handle.stack.forEach((handler: any) => {
          if (handler.route) {
            routes.push({
              path: handler.route.path,
              methods: Object.keys(handler.route.methods),
            });
          }
        });
      }
    });
    res.json({ routes, total: routes.length });
  });

  // Register tsoa-generated API routes
  console.log(
    "About to register tsoa routes. RegisterRoutes type:",
    typeof RegisterRoutes,
  );
  console.log("RegisterRoutes function exists:", RegisterRoutes !== undefined);
  console.log("Registering tsoa routes...");
  RegisterRoutes(app);
  console.log("Tsoa routes registered successfully");
  console.log("Routes stack length:", app._router?.stack?.length || "unknown");

  // Error handling middleware (must be last)
  app.use(errorHandler);

  return app;
}
