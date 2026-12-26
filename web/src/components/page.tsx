import { SiteHeader } from "@/components/site-header"

export function Page({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="leading-relaxed text-muted-foreground">{description}</p>}
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
      </main>
    </div>
  )
}

export function Panel({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <h2 className="font-semibold">{title}</h2>
        {aside && <div className="text-sm text-muted-foreground">{aside}</div>}
      </div>
      {children}
    </section>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="p-5 text-sm text-muted-foreground">{children}</p>
}
