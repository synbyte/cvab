import { createAdminClient } from "@/lib/supabase/admin";
import type { Announcement, DocumentRow } from "@/lib/types/database";

function isAnnouncementActive(a: Announcement, now: Date) {
  if (!a.is_active) return false;
  if (a.starts_at && new Date(a.starts_at) > now) return false;
  if (a.ends_at && new Date(a.ends_at) < now) return false;
  return true;
}

export async function getActiveAnnouncements(): Promise<Announcement[]> {
  try {
    const admin = createAdminClient();
    const now = new Date().toISOString();
    const { data, error } = await admin
      .from("announcements")
      .select("*")
      .eq("is_active", true)
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order("updated_at", { ascending: false });

    if (error || !data) return [];
    return data.filter((row) =>
      isAnnouncementActive(row as Announcement, new Date())
    ) as Announcement[];
  } catch {
    return [];
  }
}

export async function getPublicDocuments(): Promise<DocumentRow[]> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("documents")
      .select("*")
      .eq("program", "dc_dosa")
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return data as DocumentRow[];
  } catch {
    return [];
  }
}