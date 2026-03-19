"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { siteUrl } from "@/lib/siteUrl";

const SIZES = {
  label: 512,
  sticker: 768,
  poster: 1536,
} as const;

type SizeKey = keyof typeof SIZES;

type Props = {
  slug: string;
  filename?: string;
  preset?: SizeKey;
  disabled?: boolean;
};

export default function DownloadQrButton({
  slug,
  filename,
  preset = "sticker",
  disabled = false,
}: Props) {
  const [isWorking, setIsWorking] = useState(false);

  // ✅ single source of truth for button state
  const isDisabled = disabled || isWorking;

  const handleDownload = async () => {
    if (isDisabled) return;

    try {
      setIsWorking(true);

      const url = siteUrl(`/o/${slug}`);
      const width = SIZES[preset];

      const dataUrl = await QRCode.toDataURL(url, {
        width,
        margin: 2,
        errorCorrectionLevel: "M",
      });

      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename ?? `trueorigin-qr-${slug}-${preset}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error(e);
      alert("Could not generate QR.");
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
      {isWorking ? "Generating..." : "Download QR (PNG)"}
    </button>
  );
}
