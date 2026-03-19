"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";


type Profile = {
  user_id: string;
  plan: string;
};

export default function NewProductPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const [brandName, setBrandName] = useState("");
  const [productName, setProductName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const { data } = await supabase.auth.getUser();

        if (!data.user) {
          router.push("/login");
          return;
        }

        if (ignore) return;

        const { data: profileData, error } = await supabase
          .from("profiles")
          .select("user_id, plan")
          .eq("user_id", data.user.id)
          .single();

        if (error) console.error(error);

        if (!ignore) {
          setProfile(profileData ?? null);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [router]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const bn = brandName.trim();
    const pn = productName.trim();

    if (!bn || !pn) {
      setMessage("Please enter both brand name and product name.");
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        setSubmitting(false);
        router.push("/login");
        return;
      }

      const { error } = await supabase.from("products").insert({
        user_id: data.user.id,
        brand_name: bn,
        product_name: pn,
        // Don’t set these unless you want to force defaults:
        // verification_status: "verified",
        // is_active: true,
        // is_public: true,
      });

      setSubmitting(false);

      if (error) {
        setMessage(error.message);
        return;
      }

      router.push("/"); // dashboard
    } catch (e: any) {
      console.error(e);
      setSubmitting(false);
      setMessage(e?.message ?? "Something went wrong.");
    }
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 800, margin: "60px auto", padding: 16 }}>
        <p>Loading...</p>
      </main>
    );
  }

  // Optional: block creation if plan is inactive (you already treat this on dashboard)
  const planIsActive = profile?.plan !== "inactive";

  return (
    <main style={{ maxWidth: 800, margin: "60px auto", padding: 16 }}>
      <h1 style={{ fontSize: 34, fontWeight: 900 }}>New Product</h1>

      <div style={{ marginTop: 10 }}>
        <Link href="/" style={{ textDecoration: "underline" }}>
          ← Back to dashboard
        </Link>
      </div>

      <div
        style={{
          marginTop: 18,
          padding: 16,
          border: "1px solid #333",
          borderRadius: 12,
        }}
      >
        <div style={{ fontWeight: 900 }}>Plan</div>
        <div style={{ marginTop: 6 }}>
          Current plan: <b>{profile?.plan ?? "starter"}</b>
        </div>
        {!planIsActive && (
          <div style={{ marginTop: 8, color: "crimson", fontSize: 13 }}>
            Your plan is inactive. Product creation is disabled.
          </div>
        )}
      </div>

      <form
        onSubmit={onCreate}
        style={{
          marginTop: 22,
          padding: 16,
          border: "1px solid #333",
          borderRadius: 12,
          display: "grid",
          gap: 12,
          maxWidth: 520,
        }}
      >
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13, opacity: 0.8 }}>Brand name</label>
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g., Farm & Field"
            style={{
              padding: 12,
              borderRadius: 10,
              border: "1px solid #ccc",
              outline: "none",
            }}
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13, opacity: 0.8 }}>Product name</label>
          <input
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g., Heritage Canvas Hat"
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
          disabled={submitting || !planIsActive}
          style={{
            padding: 12,
            borderRadius: 10,
            border: "1px solid #333",
            cursor: submitting || !planIsActive ? "not-allowed" : "pointer",
            fontWeight: 700,
            opacity: submitting || !planIsActive ? 0.6 : 1,
          }}
        >
          {submitting ? "Creating…" : "Create product"}
        </button>

        {message && (
          <div style={{ color: "crimson", fontSize: 14 }}>{message}</div>
        )}
      </form>
    </main>
  );
}
