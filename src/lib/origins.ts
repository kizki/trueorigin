import { supabase } from "@/lib/supabaseClient";

export async function getOriginForProduct(productId: string) {
  const { data: origin, error } = await supabase
    .from("origin_records")
    .select(
      "production_city, production_region, production_country, production_method, production_window_start, production_window_end, created_at"
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return origin ?? null;
}
