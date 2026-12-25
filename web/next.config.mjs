// NEXT_PUBLIC_ qiymatlari har bir tashrif buyuruvchining brauzeriga tushadi.
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
const jwtPayload = key.startsWith("eyJ") ? Buffer.from(key.split(".")[1] ?? "", "base64url").toString() : ""
if (key.startsWith("sb_secret_") || jwtPayload.includes("service_role")) {
  throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY ga maxfiy kalit yozilgan. Ochiq (publishable yoki anon) kalitni qo'ying.")
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
        ],
      },
    ]
  },
}

export default nextConfig
