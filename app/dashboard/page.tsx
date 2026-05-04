import { headers } from "next/headers"
import {
  RiFingerprintLine,
  RiMacbookLine,
  RiPulseLine,
  RiSmartphoneLine,
} from "@remixicon/react"

import { AddPasskeyDialog } from "@/components/dashboard/add-passkey-dialog"
import { LogoutButton } from "@/components/dashboard/logout-button"
import { PasskeyRowActions } from "@/components/dashboard/passkey-row-actions"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { detectDevice, sameDevice } from "@/lib/device-detect"
import { getPasskeysByUserId } from "@/lib/passkeys"
import { requireServerSession } from "@/lib/session"

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("az-AZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export default async function DashboardPage() {
  const session = await requireServerSession()
  const requestHeaders = await headers()
  const currentDevice = detectDevice(requestHeaders.get("user-agent"))
  const userPasskeys = await getPasskeysByUserId(session.user.id)
  const canDelete = userPasskeys.length > 1

  const devices = Object.values(
    userPasskeys.reduce<
      Record<
        string,
        {
          id: string
          browser: string
          os: string
          deviceName: string
          deviceType: string
          lastUsedAt: Date
          passkeyCount: number
          isCurrent: boolean
        }
      >
    >((accumulator, passkey) => {
      const key = `${passkey.deviceName}:${passkey.browser}:${passkey.os}:${passkey.deviceType}`

      if (!accumulator[key]) {
        accumulator[key] = {
          id: passkey.id,
          browser: passkey.browser,
          os: passkey.os,
          deviceName: passkey.deviceName,
          deviceType: passkey.deviceType,
          lastUsedAt: passkey.lastUsedAt,
          passkeyCount: 0,
          isCurrent: sameDevice(passkey, currentDevice),
        }
      }

      accumulator[key].passkeyCount += 1

      if (passkey.lastUsedAt > accumulator[key].lastUsedAt) {
        accumulator[key].lastUsedAt = passkey.lastUsedAt
      }

      if (sameDevice(passkey, currentDevice)) {
        accumulator[key].isCurrent = true
      }

      return accumulator
    }, {})
  ).sort((left, right) => right.lastUsedAt.getTime() - left.lastUsedAt.getTime())

  return (
    <main className="min-h-svh bg-muted/30 px-6 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <Badge variant="outline" className="w-fit">
              Aktiv passkey sessiyası
            </Badge>
            <h1 className="text-3xl font-medium tracking-tight">
              Autentifikasiya paneli
            </h1>
            <p className="text-sm text-muted-foreground">
              Cihaz kredensiallarını idarə edin, son istifadələri izləyin və cari
              sessiyanı təhlükəsiz saxlayın.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <AddPasskeyDialog />
            <LogoutButton />
          </div>
        </div>

        <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">İstifadəçi məlumatı</CardTitle>
              <CardDescription>
                Cari Better Auth sessiyanız və əsas hesab kimliyiniz.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-none border bg-background p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  İstifadəçi ID-si
                </p>
                <p className="mt-2 break-all text-sm">{session.user.id}</p>
              </div>
              <div className="rounded-none border bg-background p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  E-poçt
                </p>
                <p className="mt-2 text-sm">{session.user.email}</p>
              </div>
              <div className="rounded-none border bg-background p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Sessiya
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge>Aktiv</Badge>
                  <span className="text-sm text-muted-foreground">
                    Bitmə vaxtı: {formatDateTime(session.session.expiresAt)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cari cihaz</CardTitle>
              <CardDescription>
                Bu sessiyanı işlədən brauzer və əməliyyat sistemi.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-none border bg-background p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Brauzer
                </p>
                <p className="mt-2 text-sm">{currentDevice.browser}</p>
              </div>
              <div className="rounded-none border bg-background p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Əməliyyat sistemi
                </p>
                <p className="mt-2 text-sm">{currentDevice.os}</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <CardTitle className="text-base">Passkey-lər</CardTitle>
                <CardDescription>
                  Paneldən çıxmadan fərdi kredensialların adını dəyişin və ya silin.
                </CardDescription>
              </div>
              <Badge variant="outline">{userPasskeys.length} qeydiyyatda</Badge>
            </CardHeader>
            <CardContent>
              {userPasskeys.length === 0 ? (
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <RiFingerprintLine />
                    </EmptyMedia>
                    <EmptyTitle>Hələ passkey yoxdur</EmptyTitle>
                    <EmptyDescription>
                      Şifrəsiz girişə başlamaq üçün bu hesab üçün ilk kredensialı
                      qeydiyyatdan keçirin.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Passkey adı</TableHead>
                      <TableHead>Cihaz</TableHead>
                      <TableHead>Yaradılıb</TableHead>
                      <TableHead>Son istifadə</TableHead>
                      <TableHead className="w-16 text-right">Əməliyyatlar</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userPasskeys.map((passkey) => {
                      const isCurrentDevice = sameDevice(passkey, currentDevice)

                      return (
                        <TableRow key={passkey.id}>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {passkey.name ?? "Adsız passkey"}
                                </span>
                                {isCurrentDevice ? (
                                  <Badge variant="outline">Cari</Badge>
                                ) : null}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {passkey.deviceName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {passkey.browser} / {passkey.os}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDateTime(passkey.createdAt)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDateTime(passkey.lastUsedAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <PasskeyRowActions
                              canDelete={canDelete}
                              passkeyId={passkey.id}
                              passkeyName={passkey.name ?? "Adsız passkey"}
                            />
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </section>

        <section>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cihazlar</CardTitle>
              <CardDescription>
                Bu hesabla əlaqəli bütün qeydiyyatlı cihaz profilləri.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="flex flex-col gap-4 rounded-none border bg-background p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-none border bg-muted">
                        {device.deviceType === "mobile" ? (
                          <RiSmartphoneLine className="size-4" />
                        ) : (
                          <RiMacbookLine className="size-4" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{device.deviceName}</p>
                        <p className="text-xs text-muted-foreground">
                          {device.browser} / {device.os}
                        </p>
                      </div>
                    </div>
                    {device.isCurrent ? <Badge>Cari</Badge> : null}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <RiPulseLine className="size-4 text-foreground" />
                      Son istifadə: {formatDateTime(device.lastUsedAt)}
                    </span>
                    <span>{device.passkeyCount} passkey</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}
