"use client";

import { useEffect } from "react";
import { redirectIfAuthed } from "@/lib/redirectIfAuthed";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();

useEffect(() => {
  redirectIfAuthed(router);
}, [router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    router.replace("/");
  }

  return (
    <main style={{ maxWidth: 420, margin: "60px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
  Origin pages brands can’t quietly change.
</h1>
<p style={{ marginBottom: 24, opacity: 0.8 }}>
  Create and manage public, timestamped origin records behind QR codes.
</p>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <label style={{ display: "grid", gap: 6 }}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #333" }}
          />
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #333" }}
          />
        </label>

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
          {loading ? "Logging in..." : "Log in"}
        </button>

        {/* Forgot password link */}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 2 }}>
          <Link href="/forgot-password" style={{ fontSize: 13, textDecoration: "underline", opacity: 0.85 }}>
            Forgot password?
          </Link>
        </div>

        <p style={{ fontSize: 13, opacity: 0.6, textAlign: "center" }}>
          No app required for customers. Works with any phone camera.
        </p>



        {message && <p style={{ color: "tomato" }}>{message}</p>}
      </form>

      <p style={{ marginTop: 16, opacity: 0.85 }}>
        Need an account? <Link href="/signup">Create an origin page</Link>
      </p>
      <p style={{ marginTop: 8, fontSize: 12, opacity: 0.5 }}>
  Public origin records remain accessible even if verification is paused.
</p>

    </main>
  );
}
