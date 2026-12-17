"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Announcement } from "@/lib/types/database";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "tcinfo_dismissed_announcements";

function getDismissed(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function dismiss(id: string) {
  const next = Array.from(new Set(getDismissed().concat(id)));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

const severityClass: Record<string, string> = {
  info: "bg-blue-50 border-blue-200 text-blue-900",
  warning: "bg-amber-50 border-amber-300 text-amber-950",
  urgent: "bg-red-50 border-red-300 text-red-950",
};

export function AnnouncementBanners({ banners }: { banners: Announcement[] }) {
  const [visible, setVisible] = useState<Announcement[]>([]);

  useEffect(() => {
    const dismissed = getDismissed();
    setVisible(banners.filter((b) => !dismissed.includes(b.id)));
  }, [banners]);

  if (!visible.length) return null;

  return (
    <div className="fixed top-[4.75rem] left-0 right-0 z-30 flex flex-col gap-2 px-2 md:px-4 pointer-events-none">
      {visible.map((b) => (
        <div
          key={b.id}
          role="region"
          aria-label="Site announcement"
          className={cn(
            "pointer-events-auto grid w-full max-w-[100vw] grid-cols-[minmax(0,1fr)_auto] items-start gap-2 border rounded-md px-3 py-2.5 text-sm shadow-sm sm:gap-3 sm:px-4",
            severityClass[b.severity]
          )}
        >
          <p className="min-w-0 break-words [overflow-wrap:anywhere] leading-snug">
            {b.title ? (
              <strong className="mr-1 block sm:inline">{b.title}</strong>
            ) : null}
            <span className="whitespace-pre-wrap">{b.body}</span>
          </p>
          <button
            type="button"
            className="sticky top-0 shrink-0 rounded-md border border-black/10 bg-white/80 p-1.5 hover:bg-white shadow-sm"
            aria-label="Dismiss announcement"
            onClick={() => {
              dismiss(b.id);
              setVisible((v) => v.filter((x) => x.id !== b.id));
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}