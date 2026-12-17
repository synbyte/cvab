import { createAdminClient } from "@/lib/supabase/admin";
import { generateAccessibleHtml } from "@/lib/accessibility/generate-html";

const BUCKET = "court-files";

/** Fallback when Trigger.dev is not configured — runs on the server during upload/reprocess. */
export async function processDocumentInline(documentId: string) {
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .single();

  if (!doc?.original_path) throw new Error("Document not found");

  const { data: fileData, error: dlError } = await admin.storage
    .from(BUCKET)
    .download(doc.original_path);

  if (dlError || !fileData) throw new Error(dlError?.message ?? "Download failed");

  const buffer = Buffer.from(await fileData.arrayBuffer());
  const fileHint = (doc.original_path as string)?.split("/").pop() ?? doc.title;
  const mime =
    (doc.mime_type as string) ||
    (fileHint.toLowerCase().endsWith(".pdf")
      ? "application/pdf"
      : "application/octet-stream");
  const result = await generateAccessibleHtml(buffer, mime, doc.title || fileHint);

  const accessiblePath = `accessible/${documentId}/${Date.now()}.html`;
  const { error: upError } = await admin.storage
    .from(BUCKET)
    .upload(accessiblePath, Buffer.from(result.html, "utf8"), {
      contentType: "text/html; charset=utf-8",
      upsert: true,
    });
  if (upError) throw new Error(upError.message);

  await admin
    .from("documents")
    .update({
      accessible_path: accessiblePath,
      accessibility_status: result.needsReview ? "needs_review" : "processed",
      accessibility_notes: result.notes ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", documentId);
}