"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RiLoaderLine, RiLogoutBoxRLine } from "@remixicon/react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"

export function LogoutButton() {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  async function handleLogout() {
    setIsPending(true)

    try {
      const result = await authClient.signOut()

      if (result.error) {
        toast.error(result.error.message ?? "Çıxış etmək mümkün olmadı.")
        return
      }

      router.replace("/")
      router.refresh()
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button type="button" variant="outline" onClick={handleLogout} disabled={isPending}>
      {isPending ? (
        <RiLoaderLine data-icon="inline-start" className="animate-spin" />
      ) : (
        <RiLogoutBoxRLine data-icon="inline-start" />
      )}
      Çıxış
    </Button>
  )
}
