"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RiAddLine, RiLoaderLine } from "@remixicon/react"
import { toast } from "sonner"

import { syncPasskeyMetadata } from "@/app/dashboard/actions"
import { authClient } from "@/lib/auth-client"
import { translatePasskeyMessage } from "@/lib/passkey-message"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function AddPasskeyDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [isPending, setIsPending] = useState(false)

  async function handleAddPasskey() {
    setIsPending(true)

    try {
      const result = await authClient.passkey.addPasskey({
        name: name.trim() || "Yeni passkey",
      })

      if (result.error || !result.data?.id) {
        toast.error(
          translatePasskeyMessage(
            result.error?.message,
            "Passkey əlavə etmək mümkün olmadı."
          )
        )
        return
      }

      const syncedPasskey = await syncPasskeyMetadata({
        passkeyId: result.data.id,
      })

      if (!syncedPasskey.ok) {
        toast.error(syncedPasskey.message)
        return
      }

      toast.success("Passkey əlavə olundu.")
      setOpen(false)
      setName("")
      router.refresh()
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button">
          <RiAddLine data-icon="inline-start" />
          Passkey əlavə et
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Yeni passkey əlavə et</DialogTitle>
          <DialogDescription>
            Bu hesab üçün başqa cihaz kredensialı qeydiyyatdan keçirin.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="passkey-name">Passkey adı</FieldLabel>
            <FieldContent>
              <Input
                id="passkey-name"
                placeholder="İş noutbuku"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isPending}
              />
              <FieldDescription>
                Bu ad paneldə görünəcək etiketdir. Cihaz detalları avtomatik
                müəyyən olunur.
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Ləğv et
          </Button>
          <Button type="button" onClick={handleAddPasskey} disabled={isPending}>
            {isPending ? (
              <RiLoaderLine data-icon="inline-start" className="animate-spin" />
            ) : (
              <RiAddLine data-icon="inline-start" />
            )}
            Passkey qeydiyyatdan keçir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
