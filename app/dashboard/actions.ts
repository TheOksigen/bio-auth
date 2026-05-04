"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { and, count, eq } from "drizzle-orm"
import { z } from "zod"

import { auth, syncPasskeyMetadataForUser } from "@/lib/auth"
import { db } from "@/lib/db"
import { getPasskeysByUserId } from "@/lib/passkeys"
import { passkeys } from "@/drizzle/schema"

const idSchema = z.object({
  passkeyId: z.string().min(1),
})

const renameSchema = z.object({
  passkeyId: z.string().min(1),
  name: z.string().trim().min(1).max(64),
})

async function getActionSession() {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({
    headers: requestHeaders,
  })

  if (!session?.user) {
    throw new Error("Passkey-ləri idarə etmək üçün giriş etməlisiniz.")
  }

  return {
    session,
    requestHeaders,
  }
}

function getActionErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return "Xəta baş verdi. Yenidən cəhd edin."
}

export async function listPasskeys() {
  const { session } = await getActionSession()
  return getPasskeysByUserId(session.user.id)
}

export async function syncPasskeyMetadata(input: { passkeyId: string }) {
  try {
    const parsedInput = idSchema.parse(input)
    const { session, requestHeaders } = await getActionSession()

    await syncPasskeyMetadataForUser({
      passkeyId: parsedInput.passkeyId,
      userId: session.user.id,
      userAgent: requestHeaders.get("user-agent"),
    })

    revalidatePath("/dashboard")

    return { ok: true as const }
  } catch (error) {
    return {
      ok: false as const,
      message: getActionErrorMessage(error),
    }
  }
}

export async function renamePasskey(input: {
  passkeyId: string
  name: string
}) {
  try {
    const parsedInput = renameSchema.parse(input)
    const { requestHeaders } = await getActionSession()

    await auth.api.updatePasskey({
      headers: requestHeaders,
      body: {
        id: parsedInput.passkeyId,
        name: parsedInput.name,
      },
    })

    await db
      .update(passkeys)
      .set({
        updatedAt: new Date(),
      })
      .where(eq(passkeys.id, parsedInput.passkeyId))

    revalidatePath("/dashboard")

    return { ok: true as const }
  } catch (error) {
    return {
      ok: false as const,
      message: getActionErrorMessage(error),
    }
  }
}

export async function deletePasskey(input: { passkeyId: string }) {
  try {
    const parsedInput = idSchema.parse(input)
    const { session, requestHeaders } = await getActionSession()

    const [{ total }] = await db
      .select({ total: count() })
      .from(passkeys)
      .where(eq(passkeys.userId, session.user.id))

    if (total <= 1) {
      throw new Error(
        "Son giriş üsulunuzu silməzdən əvvəl başqa bir passkey əlavə edin."
      )
    }

    const [targetPasskey] = await db
      .select({ id: passkeys.id })
      .from(passkeys)
      .where(
        and(
          eq(passkeys.id, parsedInput.passkeyId),
          eq(passkeys.userId, session.user.id)
        )
      )
      .limit(1)

    if (!targetPasskey) {
      throw new Error("Passkey tapılmadı.")
    }

    await auth.api.deletePasskey({
      headers: requestHeaders,
      body: {
        id: parsedInput.passkeyId,
      },
    })

    revalidatePath("/dashboard")

    return { ok: true as const }
  } catch (error) {
    return {
      ok: false as const,
      message: getActionErrorMessage(error),
    }
  }
}
