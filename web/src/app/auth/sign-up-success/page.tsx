import Link from "next/link"
import { MailCheck } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-muted/30">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success mb-4">
          <MailCheck className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Emailingizni tekshiring</h1>
        <p className="text-muted-foreground leading-relaxed mb-6">
          Sizga tasdiqlash havolasi yuborildi. Havoladan o&apos;tgandan so&apos;ng
          tizimga kirishingiz mumkin.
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
