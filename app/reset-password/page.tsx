"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { colors, input, buttonStyle } from "@/lib/theme"

export default function ResetPasswordPage() {
  const [token, setToken] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setToken(params.get("token") || "")
  }, [])

  async function handleSubmit() {
    if (!password || !confirm) {
      alert("Fill in both password fields")
      return
    }
    if (password !== confirm) {
      alert("Passwords don't match")
      return
    }

    setLoading(true)

    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      alert(data.error || "Error")
      return
    }

    setDone(true)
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
          Set a new password
        </h1>

        {done ? (
          <>
            <p style={{ fontSize: 13, textAlign: "center", background: colors.successSoft, color: colors.success, padding: 12, borderRadius: 8, marginTop: 12 }}>
              Password updated. You can sign in now.
            </p>
            <p style={{ marginTop: 18, fontSize: 13, textAlign: "center" }}>
              <a href="/login" style={{ color: colors.blue, fontWeight: 600, textDecoration: "none" }}>
                Go to login
              </a>
            </p>
          </>
        ) : !token ? (
          <p style={{ fontSize: 13, color: colors.danger, textAlign: "center", marginTop: 12 }}>
            Missing reset token. Please use the link from your email.
          </p>
        ) : (
          <>
            <p style={{ fontSize: 13, color: colors.muted, textAlign: "center", marginBottom: 24 }}>
              Choose a new password for your account
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSubmit()
              }}
            >
              <label style={label}>New password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...input, marginBottom: 14 }}
              />

              <label style={label}>Confirm password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                style={{ ...input, marginBottom: 20 }}
              />

              <button type="submit" disabled={loading} style={{ ...buttonStyle("primary"), width: "100%", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Saving..." : "Save new password"}
              </button>
            </form>
          </>
        )}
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
