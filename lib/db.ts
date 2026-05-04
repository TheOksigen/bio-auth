import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import { env } from "@/lib/env"
import * as schema from "@/drizzle/schema"

const globalForDb = globalThis as typeof globalThis & {
  postgresClient?: ReturnType<typeof postgres>
}

const postgresClient =
  globalForDb.postgresClient ??
  postgres(env.DATABASE_URL, {
    max: 10,
    prepare: false,
  })

if (env.NODE_ENV !== "production") {
  globalForDb.postgresClient = postgresClient
}

export const db = drizzle(postgresClient, { schema })

