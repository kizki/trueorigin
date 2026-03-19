import { supabaseAdmin } from "@/lib/supabaseAdmin";

export type ProductBySlug = {
  id: string;
  product_name: string;
  brand_name: string;
  primary_image_url: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export async function getProductBySlug(slug: string): Promise<ProductBySlug | null> {
  // 1) QR lookup
  const { data: qr, error: qrError } = await supabaseAdmin
    .from("qr_codes")
    .select("product_id")
    .eq("redirect_slug", slug)
    .maybeSingle();

  if (qrError) {
    console.error("getProductBySlug qr error:", qrError);
    return null;
  }
  if (!qr?.product_id) return null;

  // 2) Product lookup
  const { data: product, error: productError } = await supabaseAdmin
    .from("products")
    .select(`
        id,
        product_name,
         brand_name,
         primary_image_url,
         created_at,
         updated_at
`           )   

    .eq("id", qr.product_id)
    .maybeSingle();

  if (productError) {
    console.error("getProductBySlug product error:", productError);
    return null;
  }
  if (!product) return null;

  return {
    id: product.id,
    product_name: product.product_name,
    brand_name: product.brand_name,
    primary_image_url: product.primary_image_url ?? null,
    created_at: product.created_at ?? null,
    updated_at: product.updated_at ?? null,
  };
}
