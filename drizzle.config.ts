import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run drizzle commands");
}

// TiDB Cloud only accepts TLS connections, and drizzle-kit ignores TLS when it
// is given a bare `url`, so the pieces are parsed out and passed explicitly.
const url = new URL(connectionString);
const enableSsl = /^(1|true|yes)$/i.test(process.env.DATABASE_SSL ?? "");

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "") || "test",
    ...(enableSsl
      ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } as const }
      : {}),
  },
});
