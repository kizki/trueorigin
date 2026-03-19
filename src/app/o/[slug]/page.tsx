import { resolvePublicScan } from "@/lib/resolvePublicScan";

type VerificationState = "VERIFIED" | "UNVERIFIED";

function formatDate(d?: string | null) {
  if (!d) return "—";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateTime(d?: Date) {
  if (!d) return "—";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function joinLocation(
  city?: string | null,
  region?: string | null,
  country?: string | null
) {
  return [city, region, country].filter(Boolean).join(", ") || "—";
}

const SKIN: Record<
  VerificationState,
  {
    pillBg: string;
    pillText: string;
    badgeLabel: string;
    explainer: string;
    bulletsTitle: string;
    bullets: string[];
    meaningTitle: string;
    meaning: string[];
    sealSrc: string;
  }
> = {
  VERIFIED: {
    pillBg: "#dfead7",
    pillText: "#2f4f2f",
    badgeLabel: "Origin Verified",
    explainer:
      "This product’s origin information has been verified and recorded as a timestamped public record.",
    bulletsTitle: "Verified includes",
    bullets: [
      "Brand and product identity confirmed",
      "Declared production location recorded",
      "Declared production method recorded",
      "Changes timestamped for auditability",
    ],
    meaningTitle: "What this means",
    meaning: [
      "The brand has provided origin details for this product.",
      "Those details have been reviewed and recorded by TrueOrigin.",
      "Future changes will be publicly timestamped.",
    ],
    sealSrc: "/TrueSeal_Verified.svg",
  },
  UNVERIFIED: {
    pillBg: "#eceff3",
    pillText: "#374151",
    badgeLabel: "Origin Unverified",
    explainer:
      "This product is registered with TrueOrigin, but its origin details have not been verified or published yet.",
    bulletsTitle: "Not yet verified",
    bullets: [
      "This QR may still be valid",
      "Origin details may be added soon",
      "Verification is pending or incomplete",
    ],
    meaningTitle: "What this means",
    meaning: [
      "The product exists in the TrueOrigin system.",
      "Origin details have not been verified or published.",
      "This status may change if the brand completes verification.",
    ],
    sealSrc: "/TrueSeal_Unverified.svg",
  },
};

export default async function PublicOriginPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const result = await resolvePublicScan(slug);

  const scannedAt = new Date();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
  const shareUrl = siteUrl ? `${siteUrl}/o/${slug}` : `/o/${slug}`;

  if (result.status === "NOT_FOUND") {
    return (
      <main style={{ minHeight: "100vh", background: "#f3f4f6", padding: "56px 18px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <div
            style={{
              background: "#fff",
              borderRadius: 22,
              border: "1px solid #e5e7eb",
              boxShadow: "0 18px 50px rgba(0,0,0,0.06)",
              padding: 22,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 12, letterSpacing: 1.4, opacity: 0.7, fontWeight: 800 }}>
              TRUEORIGIN
            </div>

            <h1 style={{ margin: "10px 0 0", fontSize: 22, fontWeight: 900 }}>
              QR code not recognized
            </h1>

            <p style={{ marginTop: 10, opacity: 0.75, lineHeight: 1.6 }}>
              This code may be invalid, expired, or not yet published by the brand.
            </p>

            <div style={{ marginTop: 12, fontSize: 13, opacity: 0.7 }}>
              Slug:{" "}
              <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                {slug}
              </span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const { product, origin, verification } = result;

  const state: VerificationState = verification === "VERIFIED" ? "VERIFIED" : "UNVERIFIED";
  const skin = SKIN[state];

  const recordCreated = product.created_at ?? null;
  const lastUpdated = product.updated_at ?? origin?.created_at ?? product.created_at ?? null;

  const madeIn = joinLocation(
    origin?.production_city ?? null,
    origin?.production_region ?? null,
    origin?.production_country ?? null
  );

  const method = origin?.production_method ?? "—";

  const productionWindow =
    origin?.production_window_start || origin?.production_window_end
      ? `${formatDate(origin.production_window_start)} → ${formatDate(origin.production_window_end)}`
      : null;

  return (
    <main style={{ minHeight: "100vh", background: "#f3f4f6", padding: "56px 18px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 22,
            border: "1px solid #e5e7eb",
            boxShadow: "0 18px 50px rgba(0,0,0,0.06)",
            padding: 22,
          }}
        >
          {/* TOP (locked): seal + pill first */}
          <div style={{ display: "grid", gridTemplateColumns: "88px 1fr", gap: 12, alignItems: "center" }}>
            <img
              src={skin.sealSrc}
              alt="TrueOrigin Seal"
              width={88}
              height={88}
              style={{ display: "block", opacity: 0.92 }}
            />

            <div>
              <div style={{ fontSize: 12, letterSpacing: 1.4, opacity: 0.7, fontWeight: 800 }}>
                TRUEORIGIN PUBLIC RECORD
              </div>

              <div
                style={{
                  marginTop: 8,
                  height: 40,
                  borderRadius: 12,
                  background: skin.pillBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 15,
                  fontWeight: 900,
                  letterSpacing: 1.05,
                  textTransform: "uppercase",
                  color: skin.pillText,
                }}
              >
                {skin.badgeLabel.toUpperCase()}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 10, textAlign: "center", color: "#4b5563", lineHeight: 1.55, fontSize: 14 }}>
            {skin.explainer}
          </div>

          {/* Product identity (always next) */}
          <div style={{ marginTop: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "104px 1fr", gap: 14, alignItems: "center" }}>
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: 18,
                  border: "1px solid #e5e7eb",
                  background: "#f8fafc",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {product.primary_image_url ? (
                  <img
                    src={product.primary_image_url}
                    alt={product.product_name}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <div style={{ textAlign: "center", padding: 10 }}>
                    <div style={{ fontSize: 18, opacity: 0.35, lineHeight: 1 }}>▦</div>
                    <div style={{ marginTop: 8, fontSize: 12, opacity: 0.65 }}>No product image</div>
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: 26, fontWeight: 950, letterSpacing: -0.2, color: "#111827", lineHeight: 1.15 }}>
                  {product.product_name}
                </div>

                <div style={{ marginTop: 8, fontSize: 15, opacity: 0.78 }}>{product.brand_name}</div>

                <div style={{ marginTop: 10, fontSize: 12, opacity: 0.65 }}>
                  Slug:{" "}
                  <span style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{slug}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trust strip */}
          <div style={{ marginTop: 14, textAlign: "center", fontSize: 14, lineHeight: 1.7 }}>
            <div style={{ marginBottom: 6 }}>
              <span style={{ opacity: 0.7 }}>Record created: </span>
              <strong style={{ color: "#111827" }}>{formatDate(recordCreated)}</strong>
            </div>
            <div style={{ marginBottom: 6 }}>
              <span style={{ opacity: 0.7 }}>Last updated: </span>
              <strong style={{ color: "#111827" }}>{formatDate(lastUpdated)}</strong>
            </div>
            <div>
              <span style={{ opacity: 0.7 }}>Scan time: </span>
              <strong style={{ color: "#111827" }}>{formatDateTime(scannedAt)}</strong>
            </div>
          </div>

          {/* Declared origin */}
          <div style={{ marginTop: 16, background: "#efeadd", border: "1px solid #e3dccb", borderRadius: 18, padding: 18 }}>
            <div style={{ fontSize: 12, letterSpacing: 1.2, opacity: 0.85, fontWeight: 800 }}>DECLARED ORIGIN</div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 2, letterSpacing: 0.2 }}>Made in</div>
              <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: -0.15, color: "#111" }}>{madeIn}</div>
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 2, letterSpacing: 0.2 }}>Method</div>
              <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: -0.15, color: "#111" }}>{method}</div>
            </div>

            {productionWindow && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 2, letterSpacing: 0.2 }}>
                  Production window
                </div>
                <div style={{ fontSize: 15, fontWeight: 650, color: "#111" }}>{productionWindow}</div>
              </div>
            )}

            {!origin && (
              <div style={{ marginTop: 12, fontSize: 13, opacity: 0.75 }}>Origin details haven’t been added yet.</div>
            )}
          </div>

          {/* Update history */}
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, letterSpacing: 1.2, opacity: 0.75, fontWeight: 800 }}>UPDATE HISTORY</div>

            <div style={{ marginTop: 10, fontSize: 14, opacity: 0.85, lineHeight: 1.7 }}>
              {origin?.created_at ? (
                <div>{formatDate(origin.created_at)} — Origin record created.</div>
              ) : (
                <div>— No updates yet.</div>
              )}
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: "1px solid #edf0f4",
                fontSize: 14,
                opacity: 0.75,
                lineHeight: 1.6,
              }}
            >
              This is a public origin record. Changes are timestamped.
            </div>
          </div>

          {/* Combined meaning box (bottom) */}
          <div style={{ marginTop: 16, background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 16, padding: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: 1.2, opacity: 0.75, fontWeight: 900 }}>
                  {skin.bulletsTitle.toUpperCase()}
                </div>
                <ul style={{ margin: "8px 0 0", paddingLeft: 16, listStyleType: "disc", color: "#111827", lineHeight: 1.6 }}>
                  {skin.bullets.map((b: string) => (
                    <li key={b} style={{ marginBottom: 5, fontSize: 12 }}>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div style={{ fontSize: 11, letterSpacing: 1.2, opacity: 0.75, fontWeight: 900 }}>
                  {skin.meaningTitle.toUpperCase()}
                </div>
                <ul style={{ margin: "8px 0 0", paddingLeft: 16, listStyleType: "disc", color: "#111827", lineHeight: 1.6 }}>
                  {skin.meaning.map((m: string) => (
                    <li key={m} style={{ marginBottom: 5, fontSize: 12 }}>
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Share link (clickable + copy-friendly) */}
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>Share link</div>

            <div
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                background: "#f8fafc",
                padding: 12,
              }}
            >
              <a
                href={shareUrl}
                target={siteUrl ? "_blank" : undefined}
                rel={siteUrl ? "noreferrer" : undefined}
                style={{
                  display: "inline-block",
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#177a5a",
                  textDecoration: "underline",
                  marginBottom: 8,
                }}
              >
                Open link
              </a>

              <div
                style={{
                  fontSize: 13,
                  color: "#111827",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  overflowWrap: "anywhere",
                }}
              >
                {shareUrl}
              </div>
            </div>

            <div style={{ marginTop: 8, fontSize: 13, opacity: 0.75, lineHeight: 1.5 }}>
              Tip: copy this URL from your address bar, or long-press the URL on mobile.
            </div>
          </div>

          {/* Report mismatch */}
          <div style={{ marginTop: 12, fontSize: 14 }}>
            <span style={{ opacity: 0.75 }}>See something inaccurate? </span>
            <a
              href={`mailto:support@trueorigin.ai?subject=Report%20a%20mismatch%20(${encodeURIComponent(
                product.product_name
              )})&body=Hi%20TrueOrigin%2C%0A%0AI%20scanned%20a%20product%20and%20want%20to%20report%20a%20mismatch.%0A%0ASlug%3A%20${encodeURIComponent(
                slug
              )}%0AProduct%20ID%3A%20${encodeURIComponent(
                product.id
              )}%0AVerification%3A%20${encodeURIComponent(
                verification
              )}%0A%0ADetails%3A%20`}
              style={{ color: "#177a5a", fontWeight: 900, textDecoration: "underline" }}
            >
              Report a mismatch
            </a>
          </div>
        </div>

        <div style={{ height: 18 }} />
      </div>
    </main>
  );
}
