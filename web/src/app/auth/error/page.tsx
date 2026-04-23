import Link from "next/link"
import { AlertCircle } from "lucide-react"

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-muted/30">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/15 text-destructive mb-4">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Xatolik yuz berdi</h1>
        <p className="text-muted-foreground leading-relaxed mb-6">
          Autentifikatsiyadan o&apos;tishda muammo bo&apos;ldi. Qayta urinib ko&apos;ring.
        </p>
        <Link
          href="/auth/login"
          className="inline-block rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Kirish sahifasiga
        </Link>
      </div>
    </div>
  )
}
