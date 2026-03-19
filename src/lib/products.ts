import { supabase } from "@/lib/supabaseClient";

export async function getProductBySlug(slug: string) {
  // Find QR row by redirect slug
  const { data: qr, error: qrErr } = await supabase
    .from("qr_codes")
    .select("product_id, redirect_slug")
    .eq("redirect_slug", slug)
    .maybeSingle();

  if (qrErr) throw qrErr;
  if (!qr?.product_id) return null;

  // Fetch product
  const { data: product, error: prodErr } = await supabase
    .from("products")
    .select("id, product_name, brand_name, primary_image_url")
    .eq("id", qr.product_id)
    .maybeSingle();

  if (prodErr) throw prodErr;
  return product ?? null;
}
