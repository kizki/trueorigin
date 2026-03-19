"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { siteUrl } from "@/lib/siteUrl";

type Props = {
  slug: string;
  filename?: string;
  disabled?: boolean;
};

export default function DownloadQrSvgButton({
  slug,
  filename,
  disabled = false,
}: Props) {
  const [isWorking, setIsWorking] = useState(false);

  // ✅ single source of truth
  const isDisabled = disabled || isWorking;

  const handleDownload = async () => {
    if (isDisabled) return;

    try {
      setIsWorking(true);

      const url = siteUrl(`/o/${slug}`);

      const svg = await QRCode.toString(url, {
        type: "svg",
        margin: 2,
        errorCorrectionLevel: "M",
      });

      const blob = new Blob([svg], { type: "image/svg+xml" });
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename ?? `trueorigin-qr-${slug}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error(e);
      alert("Could not generate SVG QR.");
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isDisabled}
      className="px-3 py-2 rounded-md border text-sm hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isWorking ? "Generating..." : "Download QR (SVG)"}
    </button>
  );
}
