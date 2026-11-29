import "dotenv/config";
import express, { type Express } from "express";
import fs from "fs";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import path from "path";
import { registerOAuthRoutes } from "./oauth.js";
import { publicPlatformScript } from "./publicConfig.js";
import { appRouter } from "../routers.js";
import { createContext } from "./context.js";

/**
 * Builds the Express application. Nothing here binds a port, so the same app can
 * be served by a long-running Node process (see ./main.ts) or exported as a
 * handler for a serverless platform (see ../../server.ts).
 */
export function createApp(): Express {
  const app = express();
  // Behind Vercel/similar proxies the TLS terminator sets X-Forwarded-Proto;
  // trusting it keeps req.secure and secure cookies correct.
  app.set("trust proxy", 1);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Development-only convenience route; production builds ship the file in public/.
  if (process.env.NODE_ENV === "development") {
    app.get("/manus-routes.json", (_req, res) => {
      res.sendFile(path.resolve(import.meta.dirname, "../manus-routes.json"));
    });
  }

  // Serverless platforms serve static assets themselves, but when the built
  // client happens to sit next to this function fall back to it so that deep
  // links such as /journal/2026-11-29 still render the SPA instead of a 404.
  const clientIndex = path.resolve(process.cwd(), "public", "index.html");
  if (fs.existsSync(clientIndex)) {
    app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(clientIndex));
  }

  return app;
}
