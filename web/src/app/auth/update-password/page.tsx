import type { Metadata } from "next"
import { AuthShell } from "@/components/auth-shell"
import { UpdatePasswordForm } from "./update-password-form"

export const metadata: Metadata = { title: "Yangi parol" }

export default function UpdatePasswordPage() {
  return (
    <AuthShell title="Yangi parol" description="Hisobingiz uchun yangi parol kiriting.">
      <UpdatePasswordForm />
    </AuthShell>
  )
}
