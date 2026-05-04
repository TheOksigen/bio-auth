const passkeyMessageMap: Record<string, string> = {
  "Challenge not found": "Təsdiqləmə çağırışı tapılmadı.",
  "You are not allowed to register this passkey":
    "Bu passkey-i qeydiyyatdan keçirməyə icazəniz yoxdur.",
  "Failed to verify registration": "Qeydiyyatı təsdiqləmək mümkün olmadı.",
  "Passkey not found": "Passkey tapılmadı.",
  "Authentication failed": "Autentifikasiya uğursuz oldu.",
  "Unable to create session": "Sessiya yaratmaq mümkün olmadı.",
  "Failed to update passkey": "Passkey-i yeniləmək mümkün olmadı.",
  "Previously registered": "Bu passkey artıq qeydiyyatdan keçib.",
  "Registration cancelled": "Qeydiyyat ləğv edildi.",
  "Auth cancelled": "Giriş ləğv edildi.",
  "Unknown error": "Naməlum xəta baş verdi.",
  "Passkey registration requires an authenticated session":
    "Passkey qeydiyyatı üçün aktiv sessiya tələb olunur.",
  "Resolved user is invalid": "İstifadəçi məlumatı yanlışdır.",
}

export function translatePasskeyMessage(
  message: string | undefined,
  fallback: string
) {
  if (!message) {
    return fallback
  }

  return passkeyMessageMap[message] ?? message
}

