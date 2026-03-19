import { log } from "@/lib/logger";
import { getOriginForProduct } from "@/lib/origins";
import { getProductBySlug, type ProductBySlug } from "@/lib/getProductBySlug";

export type PublicScanResult =
  | {
      status: "FOUND";
      verification: "VERIFIED" | "UNVERIFIED";
      product: {
        id: string;
        product_name: string;
        brand_name: string;
        primary_image_url: string | null;
        created_at: string | null;
        updated_at: string | null;
      };
      brand: string;
      origin?: {
        production_city?: string | null;
        production_region?: string | null;
        production_country?: string | null;
        production_method?: string | null;
        production_window_start?: string | null;
        production_window_end?: string | null;
        created_at?: string | null;
      };
    }
  | {
      status: "NOT_FOUND";
    };

export async function resolvePublicScan(slug: string): Promise<PublicScanResult> {
  const started = Date.now();

  try {
    const product: ProductBySlug | null = await getProductBySlug(slug);

    if (!product) {
      log("info", "public_scan.not_found", {
        slug,
        ms: Date.now() - started,
      });
      return { status: "NOT_FOUND" };
    }

    const origin = await getOriginForProduct(product.id);

    const verification: "VERIFIED" | "UNVERIFIED" =
      origin ? "VERIFIED" : "UNVERIFIED";

    log("info", "public_scan.found", {
      slug,
      productId: product.id,
      verification,
      ms: Date.now() - started,
    });

    return {
      status: "FOUND",
      verification,
      product: {
        id: product.id,
        product_name: product.product_name,
        brand_name: product.brand_name,
        primary_image_url: product.primary_image_url ?? null,
        created_at: product.created_at ?? null,
        updated_at: product.updated_at ?? null,
      },
      brand: product.brand_name,
      origin: origin ?? undefined,
    };
  } catch (err: any) {
    log("error", "public_scan.error", {
      slug,
      ms: Date.now() - started,
      error: err?.message ?? String(err),
    });
    throw err;
  }
}

