import { createAdminClient } from "@/lib/supabase/admin";
import { buildExternalAccessibleHtml } from "@/lib/documents/external-accessible-html";
import { processDocumentInline } from "@/lib/documents/process-inline";

const BUCKET = "court-files";

export async function ensureExternalAccessibleHtml(documentId: string) {
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .single();

  if (!doc?.external_url) {
    throw new Error("No external URL to build accessible page from");
  }

  const html = buildExternalAccessibleHtml(doc.title, doc.external_url);
  const accessiblePath = `accessible/${documentId}/${Date.now()}.html`;

  const { error: upError } = await admin.storage
    .from(BUCKET)
    .upload(accessiblePath, Buffer.from(html, "utf8"), {
      contentType: "text/html; charset=utf-8",
      upsert: true,
    });
  if (upError) throw new Error(upError.message);

  const { error } = await admin
    .from("documents")
    .update({
      accessible_path: accessiblePath,
      accessibility_status: "needs_review",
      accessibility_notes: "Auto-generated wrapper for external county link",
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId);

  if (error) throw new Error(error.message);
}

export async function reprocessDocumentById(documentId: string) {
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .single();

  if (!doc) throw new Error("Document not found");

  if (doc.original_path) {
    await processDocumentInline(documentId);
    return;
  }

  if (doc.external_url) {
    await ensureExternalAccessibleHtml(documentId);
    return;
  }

  throw new Error("Document has no file or external URL to process");
}