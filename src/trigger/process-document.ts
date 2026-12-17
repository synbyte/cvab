import { task } from "@trigger.dev/sdk/v3";
import { createClient } from "@supabase/supabase-js";
import { generateAccessibleHtml } from "@/lib/accessibility/generate-html";

const BUCKET = "court-files";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

export const processDocumentAccessibility = task({
  id: "process-document-accessibility",
  run: async (payload: { documentId: string }) => {
    const admin = adminClient();
    const { data: doc, error } = await admin
      .from("documents")
      .select("*")
      .eq("id", payload.documentId)
      .single();

    if (error || !doc?.original_path) {
      throw new Error(error?.message ?? "Document missing original_path");
    }

    const { data: fileData, error: dlError } = await admin.storage
      .from(BUCKET)
      .download(doc.original_path);

    if (dlError || !fileData) {
      await admin
        .from("documents")
        .update({
          accessibility_status: "failed",
          accessibility_notes: dlError?.message,
        })
        .eq("id", payload.documentId);
      throw new Error(dlError?.message ?? "Download failed");
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const result = await generateAccessibleHtml(
      buffer,
      doc.mime_type ?? "application/octet-stream",
      doc.title
    );

    const accessiblePath = `accessible/${payload.documentId}/${Date.now()}.html`;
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
      .eq("id", payload.documentId);

    return { documentId: payload.documentId, status: result.needsReview ? "needs_review" : "processed" };
  },
});