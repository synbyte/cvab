"use server";

import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

const BUCKET = "court-files";

export async function saveAnnouncement(formData: FormData) {
  const { user } = await requireStaff("court_admin");
  const admin = createAdminClient();

  const id = (formData.get("id") as string) || undefined;
  const kind = formData.get("kind") as "banner" | "modal";
  const title = (formData.get("title") as string) || null;
  const body = formData.get("body") as string;
  const severity = (formData.get("severity") as "info" | "warning" | "urgent") || "info";
  const isActive = formData.get("is_active") === "on" || formData.get("is_active") === "true";
  const startsAt = (formData.get("starts_at") as string) || null;
  const endsAt = (formData.get("ends_at") as string) || null;
  const heroAlt = (formData.get("hero_alt") as string) || null;
  const heroFile = formData.get("hero_image") as File | null;

  let heroPath: string | null = (formData.get("hero_path") as string) || null;

  if (kind === "modal" && heroFile && heroFile.size > 0) {
    const announcementId = id ?? crypto.randomUUID();
    heroPath = `heroes/${announcementId}/${heroFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const buffer = Buffer.from(await heroFile.arrayBuffer());
    const { error: upErr } = await admin.storage.from(BUCKET).upload(heroPath, buffer, {
      contentType: heroFile.type,
      upsert: true,
    });
    if (upErr) return { error: upErr.message };
    if (!id) formData.set("generated_id", announcementId);
  }

  const payload = {
    kind,
    title: kind === "modal" ? title : title || null,
    body,
    severity,
    hero_path: kind === "modal" ? heroPath : null,
    hero_alt: kind === "modal" && heroPath ? heroAlt : null,
    is_active: isActive,
    starts_at: startsAt ? new Date(startsAt).toISOString() : null,
    ends_at: endsAt ? new Date(endsAt).toISOString() : null,
    created_by: user.id,
    updated_at: new Date().toISOString(),
  };

  if (id) {
    const { error } = await admin.from("announcements").update(payload).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const newId = (formData.get("generated_id") as string) || crypto.randomUUID();
    const { error } = await admin.from("announcements").insert({ ...payload, id: newId });
    if (error) return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/forms");
  revalidatePath("/court-admin/announcements");
  return { success: true };
}

export type FormActionState = { error?: string; success?: string };

export async function saveAnnouncementFromForm(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const result = await saveAnnouncement(formData);
  if (result.error) return { error: result.error };
  return { success: "Announcement published." };
}

export async function deleteAnnouncementFromForm(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const id = formData.get("announcementId") as string;
  if (!id) return { error: "Missing announcement" };
  const result = await deleteAnnouncement(id);
  if (result.error) return { error: result.error };
  return { success: "Deleted." };
}

export async function deleteAnnouncement(id: string) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { error } = await admin.from("announcements").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  revalidatePath("/court-admin/announcements");
  return { success: true };
}