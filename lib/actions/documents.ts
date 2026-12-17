"use server";

import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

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
    const { processDocumentInline } = await import(
      "@/lib/documents/process-inline"
    );
    await processDocumentInline(id);
  } catch (e) {
    await admin
      .from("documents")
      .update({
        accessibility_status: "failed",
        accessibility_notes:
          e instanceof Error ? e.message : "Processing failed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    revalidatePath("/court-admin/documents");
    return {
      error: `Uploaded, but accessibility processing failed: ${
        e instanceof Error ? e.message : "unknown error"
      }`,
    };
  }

  revalidatePath("/court-admin/documents");
  revalidatePath("/forms");
  return { success: true, document: row };
}

export async function saveAccessibleHtml(documentId: string, html: string) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const accessiblePath = `accessible/${documentId}/${Date.now()}.html`;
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
  revalidatePath(`/court-admin/documents/${documentId}`);
  revalidatePath("/forms");
  revalidatePath(`/view/${documentId}`, "layout");
  return { success: true };
}

export async function reprocessDocumentFromForm(
  _prev: { error?: string; success?: string },
  formData: FormData
) {
  const documentId = formData.get("documentId") as string;
  if (!documentId) return { error: "Missing document" };
  try {
    await reprocessDocument(documentId);
    return { success: "Reprocessed. Open Review HTML to see the new accessible version." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Reprocess failed" };
  }
}

export async function deleteDocumentFromForm(
  _prev: { error?: string; success?: string },
  formData: FormData
) {
  const documentId = formData.get("documentId") as string;
  if (!documentId) return { error: "Missing document" };
  const result = await deleteDocument(documentId);
  if (result.error) return { error: result.error };
  return { success: "Deleted." };
}

export async function saveAccessibleHtmlFromForm(
  _prev: { error?: string; success?: string },
  formData: FormData
) {
  const documentId = formData.get("documentId") as string;
  const html = formData.get("html") as string;
  if (!documentId) return { error: "Missing document" };
  const result = await saveAccessibleHtml(documentId, html);
  if (result.error) return { error: result.error };
  return { success: "Accessible HTML saved." };
}

export async function uploadDocumentFromForm(
  _prev: { error?: string; success?: string },
  formData: FormData
) {
  const result = await uploadDocument(formData);
  if (result.error) return { error: result.error };
  return { success: "Uploaded and processed. Open Review HTML to check the accessible version." };
}

export async function reprocessDocument(documentId: string) {
  await requireStaff("court_admin");
  const { reprocessDocumentById } = await import(
    "@/lib/documents/ensure-accessible"
  );
  await reprocessDocumentById(documentId);
  revalidatePath("/court-admin/documents");
  revalidatePath(`/court-admin/documents/${documentId}`);
  revalidatePath("/forms");
  revalidatePath(`/view/${documentId}`, "layout");
}