import { APIError } from "better-auth/api"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { betterAuth } from "better-auth"
import { setSessionCookie } from "better-auth/cookies"
import { passkey } from "@better-auth/passkey"
import { and, eq } from "drizzle-orm"
import { z } from "zod"

import { db } from "@/lib/db"
import { detectDevice } from "@/lib/device-detect"
import { env } from "@/lib/env"
import {
  accounts,
  passkeys,
  sessions,
  users,
  verifications,
} from "@/drizzle/schema"

const passkeyRegistrationContextSchema = z.object({
  email: z.string().trim().email(),
})

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

async function findUserByEmail(email: string) {
  const normalizedEmail = normalizeEmail(email)

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1)

  return user ?? null
}

function parseRegistrationContext(context: string | null | undefined) {
  if (!context) {
    throw APIError.from("BAD_REQUEST", {
      code: "PASSKEY_CONTEXT_REQUIRED",
      message: "Passkey hesabı yaratmaq üçün düzgün e-poçt tələb olunur.",
    })
  }

  let parsedContext: unknown

  try {
    parsedContext = JSON.parse(context)
  } catch {
    throw APIError.from("BAD_REQUEST", {
      code: "INVALID_PASSKEY_CONTEXT",
      message: "Passkey qeydiyyat sorğusu yanlışdır.",
    })
  }

  const result = passkeyRegistrationContextSchema.safeParse(parsedContext)

  if (!result.success) {
    throw APIError.from("BAD_REQUEST", {
      code: "INVALID_PASSKEY_CONTEXT",
      message: "Hesab yaratmaq üçün düzgün e-poçt ünvanı tələb olunur.",
    })
  }

  return {
    email: normalizeEmail(result.data.email),
  }
}

export const auth = betterAuth({
  appName: "Passkey Paneli",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.BETTER_AUTH_URL],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
      passkey: passkeys,
    },
  }),
  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
  },
  plugins: [
    nextCookies(),
    passkey({
      rpID: new URL(env.BETTER_AUTH_URL).hostname,
      origin: env.BETTER_AUTH_URL,
      registration: {
        requireSession: false,
        resolveUser: async ({ context }) => {
          const { email } = parseRegistrationContext(context)
          const existingUser = await findUserByEmail(email)

          if (existingUser) {
            throw APIError.from("BAD_REQUEST", {
              code: "ACCOUNT_ALREADY_EXISTS",
              message:
                "Bu e-poçt artıq hesaba bağlıdır. Mövcud passkey ilə giriş edin, sonra paneldən yeni cihaz əlavə edin.",
            })
          }

          return {
            id: `pending:${email}`,
            name: email,
            displayName: email,
          }
        },
        afterVerification: async ({ ctx, context, user }) => {
          if (!context) {
            return {
              userId: user.id,
            }
          }

          const { email } = parseRegistrationContext(context)

          let accountUser = await findUserByEmail(email)

          if (!accountUser) {
            const [createdUser] = await db
              .insert(users)
              .values({
                id: crypto.randomUUID(),
                name: email,
                email,
                emailVerified: false,
                image: null,
                createdAt: new Date(),
                updatedAt: new Date(),
              })
              .returning()

            accountUser = createdUser
          }

          const session = await ctx.context.internalAdapter.createSession(
            accountUser.id
          )

          if (!session) {
            throw new Error("Yeni hesab üçün sessiya yaratmaq mümkün olmadı.")
          }

          await setSessionCookie(ctx, {
            session,
            user: accountUser,
          })

          return {
            userId: accountUser.id,
          }
        },
      },
      authentication: {
        afterVerification: async ({ ctx, clientData }) => {
          const device = detectDevice(ctx.headers?.get("user-agent"))

          await db
            .update(passkeys)
            .set({
              deviceName: device.deviceName,
              browser: device.browser,
              os: device.os,
              deviceType: device.deviceType,
              lastUsedAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(passkeys.credentialID, clientData.id))
        },
      },
    }),
  ],
})

export async function syncPasskeyMetadataForUser(args: {
  passkeyId: string
  userId: string
  userAgent: string | null | undefined
}) {
  const device = detectDevice(args.userAgent)

  const [currentPasskey] = await db
    .select({
      id: passkeys.id,
      deviceType: passkeys.deviceType,
      credentialDeviceType: passkeys.credentialDeviceType,
    })
    .from(passkeys)
    .where(
      and(eq(passkeys.id, args.passkeyId), eq(passkeys.userId, args.userId))
    )
    .limit(1)

  if (!currentPasskey) {
    throw new Error("Passkey tapılmadı.")
  }

  await db
    .update(passkeys)
    .set({
      deviceName: device.deviceName,
      browser: device.browser,
      os: device.os,
      deviceType: device.deviceType,
      credentialDeviceType:
        currentPasskey.credentialDeviceType ?? currentPasskey.deviceType,
      lastUsedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(passkeys.id, args.passkeyId))
}

export type Session = typeof auth.$Infer.Session
