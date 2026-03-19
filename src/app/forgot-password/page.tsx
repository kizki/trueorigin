"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:3000/auth/callback",
    });

    setLoading(false);

    if (error) setErrorMsg(error.message);
    else setSent(true);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#fff",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <h1 style={{ fontSize: 34, fontWeight: 800, marginBottom: 10 }}>
          Reset password
        </h1>

        <p style={{ opacity: 0.7, marginBottom: 18 }}>
          Enter your email and we’ll send you a reset link.
        </p>

        {sent ? (
          <p style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10 }}>
            Check your email for the reset link.
          </p>
        ) : (
          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gap: 6 }}>
              <label style={{ fontSize: 13, opacity: 0.8 }}>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                required
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid #ccc",
                  outline: "none",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: 12,
                borderRadius: 10,
                border: "1px solid #333",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: 600,
              }}
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>

            {errorMsg && (
              <p style={{ color: "crimson", fontSize: 14 }}>{errorMsg}</p>
            )}
          </form>
        )}

        <div style={{ marginTop: 14, fontSize: 14 }}>
          <Link href="/login" style={{ textDecoration: "underline" }}>
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
}
