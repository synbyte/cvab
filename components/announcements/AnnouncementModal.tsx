"use client";

import { useEffect, useState } from "react";
import type { Announcement } from "@/lib/types/database";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

const severityOrder = { urgent: 0, warning: 1, info: 2 };

function pickModal(modals: Announcement[]) {
  const dismissed = getDismissed();
  const candidates = modals.filter((m) => !dismissed.includes(m.id));
  if (!candidates.length) return null;
  return [...candidates].sort((a, b) => {
    const s =
      severityOrder[a.severity] - severityOrder[b.severity];
    if (s !== 0) return s;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  })[0];
}

export function AnnouncementModalGate({ modals }: { modals: Announcement[] }) {
  const [current, setCurrent] = useState<Announcement | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const picked = pickModal(modals);
    setCurrent(picked);
    setOpen(!!picked);
  }, [modals]);

  if (!current) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o && current) {
          dismiss(current.id);
          setOpen(false);
          setCurrent(null);
        }
      }}
    >
      <DialogContent className="sm:max-w-md" aria-modal="true">
        {current.hero_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/hero/${current.id}`}
            alt={current.hero_alt ?? ""}
            className="w-full rounded-md object-cover max-h-48"
          />
        ) : null}
        <DialogHeader>
          <DialogTitle>{current.title ?? "Announcement"}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{current.body}</p>
      </DialogContent>
    </Dialog>
  );
}