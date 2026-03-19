"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!passwordsMatch) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setDone(true);
      setTimeout(() => router.replace("/login"), 900);
    }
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
          Set new password
        </h1>

        <p style={{ opacity: 0.7, marginBottom: 18 }}>
          Choose a strong password and confirm it below.
        </p>

        {done ? (
          <p style={{ padding: 12, border: "1px solid #ddd", borderRadius: 10 }}>
            Password updated. Redirecting…
          </p>
        ) : (
          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gap: 6 }}>
              <label style={{ fontSize: 13, opacity: 0.8 }}>
                New password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="New password"
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid #ccc",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "grid", gap: 6 }}>
              <label style={{ fontSize: 13, opacity: 0.8 }}>
                Confirm new password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm password"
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
              disabled={loading || !passwordsMatch}
              style={{
                padding: 12,
                borderRadius: 10,
                border: "1px solid #333",
                cursor: loading || !passwordsMatch ? "not-allowed" : "pointer",
                fontWeight: 600,
                opacity: loading || !passwordsMatch ? 0.6 : 1,
              }}
            >
              {loading ? "Updating..." : "Update password"}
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
