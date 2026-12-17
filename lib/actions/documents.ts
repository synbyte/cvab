"use server";

import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { tasks } from "@trigger.dev/sdk/v3";

const BUCKET = "court-files";

export async function updateDocumentMeta(
  id: string,
  data: { title?: string; sort_order?: number; external_url?: string | null }
) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { error } = await admin
    .from("documents")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/forms");
  revalidatePath("/court-admin/documents");
  return { success: true };
}

export async function deleteDocument(id: string) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { data: doc } = await admin.from("documents").select("*").eq("id", id).single();
  if (doc?.original_path) {
    await admin.storage.from(BUCKET).remove([doc.original_path]);
  }
  if (doc?.accessible_path) {
    await admin.storage.from(BUCKET).remove([doc.accessible_path]);
  }
  const { error } = await admin.from("documents").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/forms");
  revalidatePath("/court-admin/documents");
  return { success: true };
}

export async function uploadDocument(formData: FormData) {
  const { user } = await requireStaff("court_admin");
  const file = formData.get("file") as File | null;
  const title = (formData.get("title") as string) || file?.name || "Untitled";
  if (!file) return { error: "No file provided" };

  const admin = createAdminClient();
  const id = crypto.randomUUID();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const originalPath = `originals/${id}/${safeName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(originalPath, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
  if (uploadError) return { error: uploadError.message };

  const { data: row, error } = await admin
    .from("documents")
    .insert({
      id,
      title,
      program: "dc_dosa",
      original_path: originalPath,
      mime_type: file.type,
      accessibility_status: "pending",
      created_by: user.id,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  try {
    await tasks.trigger("process-document-accessibility", { documentId: id });
  } catch {
    const { processDocumentInline } = await import("@/lib/documents/process-inline");
    try {
      await processDocumentInline(id);
    } catch {
      // leaves status pending for manual retry
    }
  }

  revalidatePath("/court-admin/documents");
  return { success: true, document: row };
}

export async function saveAccessibleHtml(documentId: string, html: string) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const accessiblePath = `accessible/${documentId}/index.html`;
  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(accessiblePath, Buffer.from(html, "utf8"), {
      contentType: "text/html; charset=utf-8",
      upsert: true,
    });
  if (uploadError) return { error: uploadError.message };

  const { error } = await admin
    .from("documents")
    .update({
      accessible_path: accessiblePath,
      accessibility_status: "processed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId);

  if (error) return { error: error.message };
  revalidatePath("/court-admin/documents");
  revalidatePath("/forms");
  return { success: true };
}

export async function reprocessDocument(documentId: string) {
  await requireStaff("court_admin");
  try {
    await tasks.trigger("process-document-accessibility", { documentId });
    return { success: true };
  } catch {
    try {
      const { processDocumentInline } = await import("@/lib/documents/process-inline");
      await processDocumentInline(documentId);
      revalidatePath("/court-admin/documents");
      return { success: true };
    } catch (e) {
      return {
        error: e instanceof Error ? e.message : "Reprocess failed",
      };
    }
  }
}