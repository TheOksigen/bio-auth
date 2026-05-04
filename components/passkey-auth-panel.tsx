"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiFingerprintLine,
  RiKey2Line,
  RiLoaderLine,
  RiShieldCheckLine,
} from "@remixicon/react"
import { toast } from "sonner"

import { syncPasskeyMetadata } from "@/app/dashboard/actions"
import { authClient } from "@/lib/auth-client"
import { translatePasskeyMessage } from "@/lib/passkey-message"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

function isEmail(value: string) {
  return /\S+@\S+\.\S+/.test(value)
}

function getPasskeyErrorMessage(message: string | undefined) {
  return translatePasskeyMessage(
    message,
    "Passkey sorğusu uğursuz oldu. Yenidən cəhd edin."
  )
}

export function PasskeyAuthPanel() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [isRegistering, setIsRegistering] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)

  useEffect(() => {
    async function preloadConditionalUi() {
      if (typeof window === "undefined" || !("PublicKeyCredential" in window)) {
        return
      }

      const conditionalUi = PublicKeyCredential.isConditionalMediationAvailable
      if (!conditionalUi) {
        return
      }

      const isAvailable = await conditionalUi.call(PublicKeyCredential)

      if (!isAvailable) {
        return
      }

      const result = await authClient.signIn.passkey({
        autoFill: true,
      })

      if (result.data?.session) {
        router.replace("/dashboard")
        router.refresh()
      }
    }

    void preloadConditionalUi()
  }, [router])

  async function handleRegister() {
    if (!isEmail(email)) {
      toast.error("Passkey yaratmazdan əvvəl düzgün e-poçt ünvanı daxil edin.")
      return
    }

    setIsRegistering(true)

    try {
      const result = await authClient.passkey.addPasskey({
        name: email.trim().toLowerCase(),
        context: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      })

      if (result.error || !result.data?.id) {
        toast.error(getPasskeyErrorMessage(result.error?.message))
        return
      }

      const syncedPasskey = await syncPasskeyMetadata({
        passkeyId: result.data.id,
      })

      if (!syncedPasskey.ok) {
        toast.error(syncedPasskey.message)
        return
      }

      toast.success("Passkey hesabı yaradıldı.")
      router.replace("/dashboard")
      router.refresh()
    } finally {
      setIsRegistering(false)
    }
  }

  async function handleSignIn() {
    setIsSigningIn(true)

    try {
      const result = await authClient.signIn.passkey()

      if (result.error || !result.data?.session) {
        toast.error(getPasskeyErrorMessage(result.error?.message))
        return
      }

      toast.success("Passkey ilə giriş edildi.")
      router.replace("/dashboard")
      router.refresh()
    } finally {
      setIsSigningIn(false)
    }
  }

  return (
    <Card className="border-border/80 bg-card/95 backdrop-blur">
      <CardHeader className="gap-2">
        <CardTitle className="text-base">Şifrəsiz giriş</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">E-poçt</FieldLabel>
            <FieldContent>
              <Input
                id="email"
                type="email"
                autoComplete="username webauthn"
                placeholder="founder@company.az"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isRegistering || isSigningIn}
              />
              <FieldDescription>
                Yeni hesablar yalnız passkey ilə yaradılır. Mövcud hesablar əvvəl
                giriş etməli, sonra paneldən yeni cihazlar əlavə etməlidir.
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            className="w-full justify-center"
            onClick={handleRegister}
            disabled={isRegistering || isSigningIn}
          >
            {isRegistering ? (
              <RiLoaderLine data-icon="inline-start" className="animate-spin" />
            ) : (
              <RiFingerprintLine data-icon="inline-start" />
            )}
            Passkey ilə qeydiyyat
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-center"
            onClick={handleSignIn}
            disabled={isRegistering || isSigningIn}
          >
            {isSigningIn ? (
              <RiLoaderLine data-icon="inline-start" className="animate-spin" />
            ) : (
              <RiKey2Line data-icon="inline-start" />
            )}
            Passkey ilə giriş
          </Button>
        </div>

        <Separator />

        <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <RiShieldCheckLine className="size-4 text-foreground" />
            Face ID / Touch ID hazırdır
          </div>
          <div className="flex items-center gap-2">
            <RiShieldCheckLine className="size-4 text-foreground" />
            Şərti avtomatik doldurma dəstəyi
          </div>
          <div className="flex items-center gap-2">
            <RiShieldCheckLine className="size-4 text-foreground" />
            Çox cihazlı idarəetmə
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
