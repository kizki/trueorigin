"use client";

import { useState } from "react";
import { siteUrl } from "@/lib/siteUrl";

type Props = {
  slug: string;
  disabled?: boolean;
};

export default function CopyScanUrlButton({ slug, disabled }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (disabled) return;

    const url = siteUrl(`/o/${slug}`);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 900);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled}
      className="px-3 py-2 rounded-md border text-sm hover:bg-gray-50"
      style={{
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {copied ? "Copied" : "Copy URL"}
    </button>
  );
}
