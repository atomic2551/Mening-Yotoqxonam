import Link from "next/link"
import { AuthShell } from "@/components/auth-shell"

export default function SignUpSuccessPage() {
  return (
    <AuthShell
      title="Emailingizni tekshiring"
      description="Tasdiqlash havolasi yuborildi. Uni shu qurilma va brauzerda oching. Xat kelmasa, Spam papkasini ham ko'ring."
      footer={<Link href="/auth/login" className="font-medium text-primary hover:underline">Kirish sahifasi</Link>}
    />
  )
}
