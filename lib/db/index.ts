import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// The bundled sample and build-time route discovery do not use Postgres.
function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL environment variable is not set");
  return drizzle(neon(url), { schema });
}

let connection: ReturnType<typeof connect> | undefined;

export function getDb() {
  return connection ??= connect();
}
