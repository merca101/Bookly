"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable or blocked (e.g. document not focused) —
    // fall back to the legacy selection + execCommand trick.
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

export function ShareButton({
  path,
  title,
  text,
  className = "",
}: {
  path: string;
  title: string;
  text: string;
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function handleShare() {
    const url = `${window.location.origin}${path}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // User cancelled the native share sheet; nothing to do.
      }
      return;
    }

    const ok = await copyToClipboard(url);
    setStatus(ok ? "copied" : "failed");
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`card flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-center text-sm text-neutral-300 transition hover:border-white/20 hover:text-white ${className}`}
    >
      {status === "copied" ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          Link copiato
        </>
      ) : status === "failed" ? (
        "Impossibile copiare"
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Condividi
        </>
      )}
    </button>
  );
}
