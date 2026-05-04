import { desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { passkeys } from "@/drizzle/schema"

export async function getPasskeysByUserId(userId: string) {
  return db
    .select()
    .from(passkeys)
    .where(eq(passkeys.userId, userId))
    .orderBy(desc(passkeys.lastUsedAt), desc(passkeys.createdAt))
}

export type DashboardPasskey = Awaited<ReturnType<typeof getPasskeysByUserId>>[number]

