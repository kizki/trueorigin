"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import DownloadQrButton from "@/components/DownloadQrButton";
import DownloadQrSvgButton from "@/components/DownloadQrSvgButton";
import CopyScanUrlButton from "@/components/CopyScanUrlButton";

type Profile = {
  user_id: string;
  plan: string;
};

type Product = {
  id: string;
  product_name: string;
  brand_name: string;
  created_at: string;
  redirect_slug: string | null;

  verification_status?: "unverified" | "verified" | "paused" | null;
  public_updated_at?: string | null;
};

export default function AppPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);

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

        setEmail(data.user.email ?? null);

        const { data: profileData, error } = await supabase
          .from("profiles")
          .select("user_id, plan")
          .eq("user_id", data.user.id)
          .single();

        if (error) console.error(error);

        const { data: productsData, error: productsError } = await supabase
          .from("products")
          .select(
            "id, product_name, brand_name, created_at, verification_status, public_updated_at, qr_codes(redirect_slug)"
          )
          .order("created_at", { ascending: false });

        if (productsError) {
          console.error(productsError);
          if (!ignore) setLoading(false);
          return;
        }

        if (!ignore) {
          setProfile(profileData ?? null);

          const normalized =
            (productsData ?? []).map((p: any) => ({
              ...p,
              redirect_slug: p.qr_codes?.[0]?.redirect_slug ?? null,
            })) ?? [];

          setProducts(normalized);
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

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <main style={{ maxWidth: 800, margin: "60px auto", padding: 16 }}>
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 800, margin: "60px auto", padding: 16 }}>
      <h1 style={{ fontSize: 34, fontWeight: 900 }}>Dashboard</h1>
      <p style={{ opacity: 0.8, marginTop: 6 }}>Signed in as {email ?? "—"}</p>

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
      </div>

      <div
        style={{
          marginTop: 22,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 900 }}>Products</h2>
        <a href="/new-product" style={{ textDecoration: "underline" }}>
          + New product
        </a>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
        {products.length === 0 ? (
          <div style={{ opacity: 0.75 }}>No products yet.</div>
        ) : (
          products.map((p) => {
            const current = (p.verification_status ?? "unverified") as
              | "unverified"
              | "verified"
              | "paused";

            const isPaused = current === "paused";

            // ✅ No-schema enforcement: treat plan "inactive" as system-paused (billing/admin)
            const planIsActive = profile?.plan !== "inactive";
            const systemPaused = current === "paused" && !planIsActive;

            const activeLabel =
              current === "paused"
                ? systemPaused
                  ? "Paused (billing)"
                  : "Paused"
                : current === "verified"
                ? "Verified"
                : "Unverified";

            return (
              <div
                key={p.id}
                style={{
                  padding: 16,
                  border: "1px solid #333",
                  borderRadius: 12,
                }}
              >
                <div style={{ fontWeight: 900, fontSize: 18 }}>
                  {p.product_name}
                </div>

                <div style={{ opacity: 0.8 }}>{p.brand_name}</div>

                <div style={{ opacity: 0.7, fontSize: 12, marginTop: 6 }}>
                  {new Date(p.created_at).toLocaleString()}
                </div>

                {p.redirect_slug && (
                  <div style={{ marginTop: 12, fontSize: 13 }}>
                    {/* Verification status */}
                    <div>
                      <div
                        style={{ fontSize: 12, opacity: 0.6, marginBottom: 2 }}
                      >
                        Public verification status
                      </div>

                      <div
                        style={{ fontSize: 11, opacity: 0.6, marginBottom: 6 }}
                      >
                        Controls what customers see on the public origin page.
                      </div>

                      <div
                        style={{
                          display: "inline-flex",
                          border: "1px solid #333",
                          borderRadius: 12,
                          overflow: "hidden",
                        }}
                      >
                        {(
                          [
                            ["unverified", "Unverified"],
                            ["verified", "Verified"],
                            ["paused", "Paused"],
                          ] as const
                        ).map(([value, label]) => {
                          const active = current === value;

                          const displayLabel =
                            value === "verified" &&
                            current === "paused" &&
                            !systemPaused
                              ? "Resume"
                              : label;

                          // ✅ Allowed:
                          // - verified -> paused (brand pauses)
                          // - paused -> verified (brand resumes) ONLY if not systemPaused
                          // Disallowed:
                          // - any manual selection of unverified
                          const isDisabled =
                            value === "unverified" ||
                            (value === "verified" &&
                              (current !== "paused" || systemPaused)) ||
                            (value === "paused" && current !== "verified");

                          return (
                            <button
                              key={value}
                              type="button"
                              disabled={isDisabled}
                              onClick={async () => {
                                if (isDisabled || active) return;

                                const { error } = await supabase
                                  .from("products")
                                  .update({
                                    verification_status: value,
                                    public_updated_at: new Date().toISOString(),
                                  })
                                  .eq("id", p.id);

                                if (error) {
                                  alert(error.message);
                                  return;
                                }

                                setProducts((prev) =>
                                  prev.map((x) =>
                                    x.id === p.id
                                      ? { ...x, verification_status: value }
                                      : x
                                  )
                                );
                              }}
                              style={{
                                padding: "8px 12px",
                                background: active ? "#ffffff" : "transparent",
                                color: active ? "#000000" : "#ffffff",
                                border: "none",
                                fontWeight: 800,
                                cursor: isDisabled ? "not-allowed" : "pointer",
                                opacity: isDisabled ? 0.4 : 1,
                              }}
                            >
                              {displayLabel}
                            </button>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          fontSize: 11,
                          opacity: 0.55,
                          marginTop: 6,
                          maxWidth: 520,
                        }}
                      >
                        Verified is set automatically when your plan is active.
                        You can pause or resume public verification at any time.
                      </div>

                      {systemPaused && (
                        <div style={{ fontSize: 11, opacity: 0.65, marginTop: 6 }}>
                          Verification is paused due to billing. Update payment to
                          resume.
                        </div>
                      )}

                      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 6 }}>
                        Current status: <b>{activeLabel}</b>
                      </div>
                    </div>

                    {/* Public scan link */}
                    <div style={{ opacity: 0.6, marginTop: 12, marginBottom: 4 }}>
                      Public scan link
                    </div>

                    <a
                      href={`/o/${p.redirect_slug}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: "underline" }}
                    >
                      {`/o/${p.redirect_slug}`}
                    </a>

                    <div style={{ fontSize: 11, opacity: 0.6, marginTop: 4 }}>
                      This is where customers land when they scan the QR code.
                    </div>

                    {/* QR tools */}
                    <div
                      style={{
                        marginTop: 10,
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <CopyScanUrlButton
                        slug={p.redirect_slug}
                        disabled={isPaused}
                      />
                      <DownloadQrButton
                        slug={p.redirect_slug}
                        preset="label"
                        disabled={isPaused}
                      />
                      <DownloadQrSvgButton
                        slug={p.redirect_slug}
                        disabled={isPaused}
                      />
                    </div>

                    {isPaused && (
                      <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
                        QR downloads are disabled while verification is paused.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <button
        onClick={logout}
        style={{
          marginTop: 20,
          padding: "10px 14px",
          borderRadius: 12,
          border: "1px solid #333",
          fontWeight: 900,
          cursor: "pointer",
        }}
      >
        Log out
      </button>
    </main>
  );
}
