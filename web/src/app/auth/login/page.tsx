import type { Metadata } from "next"
import Link from "next/link"
import { AuthShell } from "@/components/auth-shell"
import { LoginForm } from "./login-form"

export const metadata: Metadata = { title: "Kirish" }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams
  return (
    <AuthShell
      title="Kirish"
      description="Email va parol orqali hisobingizga kiring."
      footer={<>Hisobingiz yo&apos;qmi? <Link href="/auth/sign-up" className="font-medium text-primary hover:underline">Ro&apos;yxatdan o&apos;tish</Link></>}
    >
      <LoginForm next={typeof next === "string" ? next : null} />
    </AuthShell>
  )
}
