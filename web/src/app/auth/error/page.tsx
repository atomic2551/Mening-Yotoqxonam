import Link from "next/link"
import { AuthShell } from "@/components/auth-shell"

export default function AuthErrorPage() {
  return (
    <AuthShell
      title="Havola ishlamadi"
      description="Havola eskirgan yoki boshqa brauzerda ochilgan. Ro'yxatdan o'tayotgan bo'lsangiz, email tasdiqlangan bo'lishi mumkin: kirib ko'ring. Parolni tiklayotgan bo'lsangiz, yangi havola so'rang."
      footer={
        <span className="flex justify-center gap-6 font-medium text-primary">
          <Link href="/auth/login" className="hover:underline">Kirish</Link>
          <Link href="/auth/forgot-password" className="hover:underline">Parolni tiklash</Link>
        </span>
      }
    />
  )
}
