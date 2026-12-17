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
    <div className="fixed top-[52px] left-0 right-0 z-30 flex flex-col gap-1 px-2 md:px-4">
      {visible.map((b) => (
        <div
          key={b.id}
          role="region"
          aria-label="Site announcement"
          className={cn(
            "flex items-start justify-between gap-3 border rounded-md px-4 py-2 text-sm shadow-sm",
            severityClass[b.severity]
          )}
        >
          <p className="flex-1">
            {b.title ? <strong className="mr-2">{b.title}</strong> : null}
            {b.body}
          </p>
          <button
            type="button"
            className="shrink-0 rounded p-1 hover:bg-black/5"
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