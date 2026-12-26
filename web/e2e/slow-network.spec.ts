import http from "node:http"
import type { AddressInfo } from "node:net"
import { expect, test } from "@playwright/test"

/** HTML'ni kichik bo'laklarda, orada kutib uzatadigan proksi: sekin mobil internet taqlidi. */
function slowProxy(target: string, bytes: number, delayMs: number) {
  const server = http.createServer((req, res) => {
    const upstream = http.request(target + req.url, { method: req.method, headers: { ...req.headers, "accept-encoding": "identity" } }, async (up) => {
      const headers = { ...up.headers }
      delete headers["content-length"]
      res.writeHead(up.statusCode ?? 502, headers)
      if (!headers["content-type"]?.includes("text/html")) return void up.pipe(res)
      const body = Buffer.concat(await up.toArray())
      for (let i = 0; i < body.length && !res.destroyed; i += bytes) {
        res.write(body.subarray(i, i + bytes))
        await new Promise((r) => setTimeout(r, delayMs))
      }
      res.end()
    })
    upstream.on("error", () => res.destroy())
    req.pipe(upstream)
  })
  return new Promise<{ url: string; close: () => void }>((resolve) =>
    server.listen(0, "127.0.0.1", () =>
      resolve({ url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() })),
  )
}

for (const [bytes, delay] of [[400, 6], [1500, 12]]) {
  test(`sekin internetda sahifa xatosiz ochiladi (${bytes} bayt)`, async ({ page, baseURL }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(`${new URL(page.url()).pathname}: ${e.message}`))
    const proxy = await slowProxy(baseURL!, bytes, delay)
    try {
      for (let i = 0; i < 8; i++) {
        await page.goto(proxy.url + (i % 2 ? "/dormitories" : "/"), { waitUntil: "networkidle" })
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      }
    } finally {
      proxy.close()
    }
    expect(errors).toEqual([])
  })
}
