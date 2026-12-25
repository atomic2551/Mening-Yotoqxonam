import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth-shell"
import { ForgotPasswordForm } from "./forgot-password-form"

export const metadata: Metadata = { title: "Parolni tiklash" }

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Parolni tiklash"
      description="Emailingizga yangi parol qo'yish havolasini yuboramiz."
      footer={<Link href="/auth/login" className="font-medium text-primary hover:underline">Kirish sahifasi</Link>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
