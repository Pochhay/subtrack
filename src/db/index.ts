import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as {
  __subtrackClient?: ReturnType<typeof postgres>;
};

// Supabase transaction pooler (port 6543) does not support prepared statements.
// Reuse the client across Next.js dev HMR reloads to avoid leaking connections.
const client =
  globalForDb.__subtrackClient ??
  postgres(connectionString, { prepare: false });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__subtrackClient = client;
}

export const db = drizzle(client, { schema });
