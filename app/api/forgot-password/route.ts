import { prisma } from "@/lib/prisma"
import { randomBytes } from "crypto"
import { sendEmail, resetPasswordEmailHtml } from "@/lib/email"

export const runtime = "nodejs"

const GENERIC = {
  message: "If that email is registered, a reset link has been sent.",
}

export async function POST(req: Request) {
  const { email } = await req.json()

  if (!email) {
    return Response.json({ error: "Email obrigatório" }, { status: 400 })
  }

  const cleanEmail = String(email).trim()

  try {
    // Busca sem diferenciar maiúsculas/minúsculas (o cadastro tem emails com casing variado).
    const user = await prisma.user.findFirst({
      where: { email: { equals: cleanEmail, mode: "insensitive" } },
    })

    // Sempre responde igual, exista ou não o usuário (evita enumerar emails).
    if (!user) {
      return Response.json(GENERIC)
    }

    // Invalida tokens anteriores ainda válidos deste usuário.
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    })

    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expiresAt },
    })

    const baseUrl = process.env.APP_URL || "http://localhost:3000"
    const link = `${baseUrl}/reset-password?token=${token}`

    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      html: resetPasswordEmailHtml(link),
    })

    return Response.json(GENERIC)
  } catch (error) {
    console.error("[forgot-password]", error)
    return Response.json({ error: "Erro interno" }, { status: 500 })
  }
}
