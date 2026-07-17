import { NextResponse } from "next/server"

type User = "rosadesierra" | "deinerdeurbay"

const CREDENTIALS: { user: User; password: string | undefined }[] = [
  { user: "deinerdeurbay", password: process.env.LOGIN_PASSWORD_DEINER },
  { user: "rosadesierra", password: process.env.LOGIN_PASSWORD_ROSA },
]

export async function POST(request: Request) {
  let password = ""
  try {
    const body = (await request.json()) as { password?: unknown }
    if (typeof body.password === "string") password = body.password
  } catch {
    password = ""
  }

  if (!password) {
    return NextResponse.json({ error: "Contraseña requerida" }, { status: 400 })
  }

  if (CREDENTIALS.every((c) => !c.password)) {
    return NextResponse.json(
      { error: "Autenticación no configurada en el servidor" },
      { status: 500 }
    )
  }

  const match = CREDENTIALS.find((c) => c.password && c.password === password)
  if (!match) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 })
  }

  return NextResponse.json({ user: match.user })
}
