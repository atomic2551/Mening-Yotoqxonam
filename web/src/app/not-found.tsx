import Link from "next/link"

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">Sahifa topilmadi</h1>
      <Link href="/" className="text-primary hover:underline">Bosh sahifaga qaytish</Link>
    </main>
  )
}
