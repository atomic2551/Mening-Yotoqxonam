"use client"

import { Button } from "@/components/ui/button"
import { toCsv } from "@/lib/validate"

export function ExportCsv({ fileName, rows }: { fileName: string; rows: (string | number | null)[][] }) {
  return (
    <Button type="button" variant="outline" onClick={() => {
      const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }))
      const a = document.createElement("a")
      a.href = url
      a.download = fileName
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }}>
      Excel uchun yuklash
    </Button>
  )
}
