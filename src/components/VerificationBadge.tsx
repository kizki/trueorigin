export default function VerificationBadge({
  status,
}: {
  status: "verified" | "unverified" | "paused";
}) {
  const map = {
    verified: { label: "Verified", bg: "#ecfdf5", border: "#10b981", text: "#065f46" },
    unverified: { label: "Unverified", bg: "#f3f4f6", border: "#9ca3af", text: "#374151" },
    paused: { label: "Verification paused", bg: "#fffbeb", border: "#f59e0b", text: "#92400e" },
  }[status];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        borderRadius: 999,
        background: map.bg,
        border: `1px solid ${map.border}`,
        color: map.text,
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {map.label}
    </span>
  );
}
