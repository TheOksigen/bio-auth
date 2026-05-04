"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiDeleteBinLine,
  RiEdit2Line,
  RiLoaderLine,
  RiMore2Fill,
} from "@remixicon/react"
import { toast } from "sonner"

import { deletePasskey, renamePasskey } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type PasskeyRowActionsProps = {
  canDelete: boolean
  passkeyId: string
  passkeyName: string
}

export function PasskeyRowActions({
  canDelete,
  passkeyId,
  passkeyName,
}: PasskeyRowActionsProps) {
  const router = useRouter()
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [draftName, setDraftName] = useState(passkeyName)
  const [isRenaming, setIsRenaming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleRename() {
    setIsRenaming(true)

    try {
      const result = await renamePasskey({
        passkeyId,
        name: draftName,
      })

      if (!result.ok) {
        toast.error(result.message)
        return
      }

      toast.success("Passkey adı dəyişdirildi.")
      setRenameOpen(false)
      router.refresh()
    } finally {
      setIsRenaming(false)
    }
  }

  async function handleDelete() {
    setIsDeleting(true)

    try {
      const result = await deletePasskey({
        passkeyId,
      })

      if (!result.ok) {
        toast.error(result.message)
        return
      }

      toast.success("Passkey silindi.")
      setDeleteOpen(false)
      router.refresh()
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Əməliyyatları aç">
            <RiMore2Fill />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault()
                setRenameOpen(true)
              }}
            >
              <RiEdit2Line />
              Adını dəyiş
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!canDelete}
              onSelect={(event) => {
                event.preventDefault()
                setDeleteOpen(true)
              }}
            >
              <RiDeleteBinLine />
              Sil
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Passkey adını dəyiş</DialogTitle>
            <DialogDescription>
              Paneldə bu kredensialı tanımaq üçün istifadə olunan adı yeniləyin.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`rename-${passkeyId}`}>Passkey adı</FieldLabel>
              <FieldContent>
                <Input
                  id={`rename-${passkeyId}`}
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  disabled={isRenaming}
                />
              </FieldContent>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDraftName(passkeyName)
                setRenameOpen(false)
              }}
              disabled={isRenaming}
            >
              Ləğv et
            </Button>
            <Button type="button" onClick={handleRename} disabled={isRenaming}>
              {isRenaming ? (
                <RiLoaderLine data-icon="inline-start" className="animate-spin" />
              ) : (
                <RiEdit2Line data-icon="inline-start" />
              )}
              Yadda saxla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogTrigger className="hidden" />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bu passkey silinsin?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu əməliyyat kredensialı hesabınızdan silir. Son passkey olduqda,
              hesabın kilidlənməsinin qarşısını almaq üçün silinməyə icazə verilmir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Ləğv et</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? (
                <RiLoaderLine data-icon="inline-start" className="animate-spin" />
              ) : (
                <RiDeleteBinLine data-icon="inline-start" />
              )}
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
