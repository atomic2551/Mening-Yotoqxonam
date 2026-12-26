// NEXT_PUBLIC_ qiymatlari build paytida almashtiriladi, shuning uchun to'liq nomi bilan yoziladi.
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL va NEXT_PUBLIC_SUPABASE_ANON_KEY kiritilmagan (.env.example ga qarang)")
  }
  return { url, key }
}
