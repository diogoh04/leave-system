import { prisma } from "@/lib/prisma"
import bcrypt from "bcrypt"

export async function POST(req: Request) {
  const { token, password } = await req.json()

  if (!token || !password) {
    return Response.json({ error: "Token e nova senha obrigatórios" }, { status: 400 })
  }

  if (String(password).length < 6) {
    return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 })
  }

  try {
    const record = await prisma.passwordResetToken.findUnique({ where: { token } })

    if (!record || record.used || record.expiresAt < new Date()) {
      return Response.json({ error: "This reset link is invalid or has expired" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
    ])

    return Response.json({ message: "Password updated. You can sign in now." })
  } catch (error) {
    console.error("[reset-password]", error)
    return Response.json({ error: "Erro interno" }, { status: 500 })
  }
}
