import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Next.js loads .env.local natively, but drizzle-kit is a separate process that
// only reads .env — without this, migrations fail with "url: undefined".
// process.loadEnvFile is built into Node 20.12+, so this needs no dependency.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Direct connection (port 5432) for migrations, not the pooler
    url: process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL!,
  },
});
