import Link from "next/link"
import { Building2 } from "lucide-react"

export function AuthShell({ title, description, footer, children }: {
  title: string; description: string; footer?: React.ReactNode; children?: React.ReactNode
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold">Mening Yotoqxonam</span>
        </Link>
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h1 className="mb-2 text-2xl font-semibold">{title}</h1>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{description}</p>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </main>
  )
}
