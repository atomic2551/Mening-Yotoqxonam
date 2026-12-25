/** Faqat shu saytning ichki yo'lini qaytaradi; begona yoki buzuq manzil o'rniga fallback. */
export function safeRedirectPath(next: string | null, fallback = "/dashboard"): string {
  if (!next?.startsWith("/")) return fallback
  try {
    const base = "http://internal.invalid"
    const url = new URL(next, base)
    // "/.//evil.example" soddalashgach "//evil.example" bo'ladi: brauzer uni begona sayt deb ochadi.
    if (url.origin !== base || url.pathname.startsWith("//")) return fallback
    return `${url.pathname}${url.search}`
  } catch {
    return fallback
  }
}
