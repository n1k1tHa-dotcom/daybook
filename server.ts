import express from "express";
import { createApp } from "./server/_core/index.js";

// Vercel's zero-config Express detector looks for a root entry (app/index/server)
// that imports the `express` package itself, so the import above and the type
// annotation below are what make `server.ts` count as the entrypoint.
// The app is built by createApp() so local dev (server/_core/main.ts) and
// serverless share exactly the same routes and middleware.
const app: express.Express = createApp();

export default app;
