"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function SignUpPage() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: { full_name: fullName },
      },
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    router.push("/auth/sign-up-success")
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-muted/30 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="flex items-center gap-2 justify-center mb-8"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="font-semibold text-lg">Mening Yotoqxonam</span>
        </Link>

        <div className="rounded-xl border border-border bg-card p-8 shadow-sm">
          <div className="flex flex-col gap-2 mb-6">
            <h1 className="text-2xl font-semibold">Ro&apos;yxatdan o&apos;tish</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Talaba hisobini yarating va ariza berishni boshlang.
            </p>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fullName">Ism familiya</Label>
              <Input
                id="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ali Valiyev"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="talaba@example.com"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Parol</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Kamida 6 ta belgi.
              </p>
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" disabled={loading} className="mt-2">
              {loading ? "Yaratilmoqda..." : "Hisob yaratish"}
            </Button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            Hisobingiz bormi?{" "}
            <Link
              href="/auth/login"
              className="text-primary font-medium hover:underline"
            >
              Kirish
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
