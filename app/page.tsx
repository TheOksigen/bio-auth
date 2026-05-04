import { redirect } from "next/navigation"
import {
  RiComputerLine,
  RiFingerprintLine,
  RiKey2Line,
  RiShieldCheckLine,
  RiSmartphoneLine,
} from "@remixicon/react"

import { PasskeyAuthPanel } from "@/components/passkey-auth-panel"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getServerSession } from "@/lib/session"

export default async function Page() {
  const session = await getServerSession()

  if (session?.user) {
    redirect("/dashboard")
  }

  return (
    <main className="min-h-svh bg-background">
      <div className="mx-auto grid min-h-svh w-full max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Badge variant="outline" className="w-fit">
              Passkey əsaslı autentifikasiya
            </Badge>
            <div className="flex max-w-2xl flex-col gap-4">
              <h1 className="max-w-xl flex text-4xl leading-tight font-medium tracking-tight sm:text-5xl">
                Passkey <RiKey2Line size={40} />
              </h1>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Face ID və ya Touch ID ilə qeydiyyatdan keçin, WebAuthn autofill ilə
                giriş edin və bütün cihaz kredensiallarını təmiz idarəetmə panelindən yönəldin.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="gap-2">
                <RiFingerprintLine className="size-5 text-primary" />
                <CardTitle className="text-sm">Yalnız passkey</CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-6 text-muted-foreground">
                Parol yoxdur, sıfırlama axını yoxdur və müasir brauzerlərdə yerli
                biometrik sorğular mövcuddur.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="gap-2">
                <RiSmartphoneLine className="size-5 text-primary" />
                <CardTitle className="text-sm">Çox cihazlı dəstək</CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-6 text-muted-foreground">
                Brauzeri, əməliyyat sistemini, son istifadə tarixini və bütün
                qeydiyyatlı kredensialları bir görünüşdən izləyin.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="gap-2">
                <RiComputerLine className="size-5 text-primary" />
                <CardTitle className="text-sm">İdarəetmə paneli</CardTitle>
              </CardHeader>
              <CardContent className="text-xs leading-6 text-muted-foreground">
                Passkey adını dəyişin və ya silin, cihaz sahibliyini yoxlayın və
                cari sessiya vəziyyətini dərhal görün.
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-none border bg-background px-3 py-2">
              <RiShieldCheckLine className="size-4 text-foreground" />
              Better Auth + WebAuthn
            </span>
            <span className="inline-flex items-center gap-2 rounded-none border bg-background px-3 py-2">
              <RiShieldCheckLine className="size-4 text-foreground" />
              Drizzle + PostgreSQL
            </span>
            <span className="inline-flex items-center gap-2 rounded-none border bg-background px-3 py-2">
              <RiShieldCheckLine className="size-4 text-foreground" />
              shadcn
            </span>
          </div>

        </section>

        <section>
          <PasskeyAuthPanel />
        </section>
      </div>
    </main>
  )
}
