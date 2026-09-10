"use client"

import { useState } from "react"
import Image from "next/image"
import { colors, input, buttonStyle } from "@/lib/theme"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit() {
    if (!email) {
      alert("Fill in your email")
      return
    }

    setLoading(true)

    const res = await fetch("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      alert(data.error || "Error")
      return
    }

    setSent(true)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: colors.bg,
        padding: 20,
      }}
    >
      <div
        style={{
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: 16,
          padding: "36px 32px",
          width: 360,
          boxShadow: "0 4px 20px rgba(15, 23, 42, 0.08)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <Image src="/Bidvest-noonanlogo.jpg" alt="Bidvest Noonan" width={160} height={72} priority style={{ height: "auto" }} />
        </div>

        <h1 style={{ fontSize: 18, fontWeight: 700, color: colors.text, textAlign: "center", marginBottom: 4 }}>
          Forgot password
        </h1>
        <p style={{ fontSize: 13, color: colors.muted, textAlign: "center", marginBottom: 24 }}>
          Enter your email and we&apos;ll send you a reset link
        </p>

        {sent ? (
          <p style={{ fontSize: 13, color: colors.text, textAlign: "center", background: colors.blueSoft, padding: 12, borderRadius: 8 }}>
            If that email is registered, a reset link has been sent. Check your inbox.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSubmit()
            }}
          >
            <label style={label}>Email</label>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ ...input, marginBottom: 20 }}
            />

            <button type="submit" disabled={loading} style={{ ...buttonStyle("primary"), width: "100%", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}

        <p style={{ marginTop: 18, fontSize: 13, color: colors.muted, textAlign: "center" }}>
          <a href="/login" style={{ color: colors.blue, fontWeight: 600, textDecoration: "none" }}>
            Back to login
          </a>
        </p>
      </div>
    </div>
  )
}

const label = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: colors.muted,
  marginBottom: 6,
}
