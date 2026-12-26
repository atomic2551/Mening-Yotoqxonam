"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">Ma&apos;lumotni yuklab bo&apos;lmadi</h1>
      <p className="text-muted-foreground">Internetni tekshirib, qayta urinib ko&apos;ring.</p>
      <Button onClick={reset}>Qayta urinish</Button>
    </main>
  )
}
