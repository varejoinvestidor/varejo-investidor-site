"use client";

import { useState } from "react";

export function CopyLinkButton({ url, label, copied }: { url: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="border border-white/20 px-3 py-2"
      onClick={() => {
        void navigator.clipboard.writeText(url).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
        });
      }}
    >
      {done ? copied : label}
    </button>
  );
}
