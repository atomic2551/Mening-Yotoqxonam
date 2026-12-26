import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth-shell"
import { SignUpForm } from "./sign-up-form"

export const metadata: Metadata = { title: "Ro'yxatdan o'tish" }

export default function SignUpPage() {
  return (
    <AuthShell
      title="Ro'yxatdan o'tish"
      description="Talaba hisobini yarating va onlayn ariza bering."
      footer={<>Hisobingiz bormi? <Link href="/auth/login" className="font-medium text-primary hover:underline">Kirish</Link></>}
    >
      <SignUpForm />
    </AuthShell>
  )
}
