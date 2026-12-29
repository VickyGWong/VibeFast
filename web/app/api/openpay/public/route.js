import { NextResponse } from "next/server"
import { getOpenPayPublicConfig } from "@/lib/openpay/server"

export const runtime = "nodejs"

export async function GET() {
  const config = getOpenPayPublicConfig()
  if (!config) {
    return NextResponse.json({ ok: false, error: "El pago con tarjeta no está configurado." }, { status: 503 })
  }
  return NextResponse.json({ ok: true, ...config })
}
