import { createApp } from "./server/_core/index";

// Vercel detects this default export and serves the whole Express app as one
// function. Local development and self-hosting use server/_core/main.ts instead.
const app = createApp();

export default app;
