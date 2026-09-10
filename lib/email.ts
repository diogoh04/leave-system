// Envio de email via Gmail SMTP (nodemailer).
// Configurar no .env / Vercel:
//   GMAIL_USER         = suaconta@gmail.com
//   GMAIL_APP_PASSWORD = senha de app de 16 caracteres gerada em https://myaccount.google.com/apppasswords
//                        (precisa da verificação em 2 etapas ativada na conta Google)

import nodemailer from "nodemailer"

type SendArgs = {
  to: string
  subject: string
  html: string
}

function getTransporter() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") // Google mostra a senha com espaços

  if (!user || !pass) return null

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  })
}

export async function sendEmail({ to, subject, html }: SendArgs) {
  const transporter = getTransporter()

  if (!transporter) {
    // Sem credenciais: loga no servidor para não travar o fluxo em desenvolvimento.
    console.warn("[email] GMAIL_USER / GMAIL_APP_PASSWORD não configurados. Email não enviado:", { to, subject })
    return { ok: false, skipped: true }
  }

  try {
    await transporter.sendMail({
      from: `Holiday Management <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    })
    return { ok: true, skipped: false }
  } catch (error) {
    console.error("[email] Falha ao enviar via Gmail:", error)
    return { ok: false, skipped: false }
  }
}

export function resetPasswordEmailHtml(link: string) {
  return `
  <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 480px; margin: 0 auto;">
    <h2 style="font-size: 18px;">Reset your password</h2>
    <p style="font-size: 14px; color: #475569;">
      We received a request to reset the password for your Holiday Management account.
      Click the button below to choose a new password. This link expires in 1 hour.
    </p>
    <p style="margin: 24px 0;">
      <a href="${link}"
         style="background: #101a3d; color: #fff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600; font-size: 14px;">
        Reset password
      </a>
    </p>
    <p style="font-size: 12px; color: #94a3b8;">
      If you didn't request this, you can safely ignore this email.<br />
      Or paste this link in your browser: ${link}
    </p>
  </div>`
}
