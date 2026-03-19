"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const hash = window.location.hash.replace("#", "");
      const params = new URLSearchParams(hash);

      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      const type = params.get("type");

      if (!access_token || !refresh_token) {
        router.replace("/login");
        return;
      }

      await supabase.auth.setSession({
        access_token,
        refresh_token,
      });

      router.replace(type === "recovery" ? "/reset-password" : "/dashboard");
    })();
  }, [router]);

  return <p style={{ padding: 40 }}>Completing authentication…</p>;
}
