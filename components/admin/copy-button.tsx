"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

/** Copies text to the clipboard with a transient confirmation label. */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API needs HTTPS or localhost; fall back to a hidden selection.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }
    if (!ok) return;

    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn("btn btn-secondary min-w-[7.25rem] px-3.5", className)}
      aria-label={copied ? "Link copied to clipboard" : "Copy verification link"}
    >
      <span className="relative flex size-4 flex-none items-center justify-center" aria-hidden="true">
        <Copy
          size={15}
          strokeWidth={2}
          className={cn(
            "absolute transition-opacity duration-200 ease-out",
            copied ? "opacity-0" : "opacity-100",
          )}
        />
        <Check
          size={16}
          strokeWidth={2.5}
          className={cn(
            "absolute transition-opacity duration-200 ease-out",
            copied ? "opacity-100" : "opacity-0",
          )}
        />
      </span>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}
