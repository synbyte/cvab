import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { saveAccessibleHtmlFromForm } from "@/lib/actions/documents";
import { StatefulForm } from "@/components/ui/action-form";
import { buildExternalAccessibleHtml } from "@/lib/documents/external-accessible-html";
import { accessibleViewHref } from "@/lib/documents/accessible-response";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BUCKET = "court-files";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function DocumentReviewPage({
  params,
}: {
  params: { id: string };
}) {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!doc) {
    return <p>Document not found.</p>;
  }

  let html = "";
  if (!doc.accessible_path && doc.external_url) {
    html = buildExternalAccessibleHtml(doc.title, doc.external_url);
  } else if (doc.accessible_path) {
    const { data } = await admin.storage
      .from(BUCKET)
      .download(doc.accessible_path);
    if (data) html = await data.text();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{doc.title}</CardTitle>
        <p className="text-sm text-gray-500">
          Edit the accessible HTML companion. Status: {doc.accessibility_status}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4 text-sm">
          <a
            className="text-blue-700 underline"
            href={accessibleViewHref(doc.id, doc.updated_at)}
            target="_blank"
            rel="noreferrer"
          >
            Preview accessible view
          </a>
          {doc.original_path || doc.external_url ? (
            <a
              className="text-blue-700 underline"
              href={`/api/files/${doc.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Original file
            </a>
          ) : null}
        </div>
        <StatefulForm action={saveAccessibleHtmlFromForm} className="space-y-3">
          <input type="hidden" name="documentId" value={params.id} />
          <Textarea
            name="html"
            className="min-h-[400px] font-mono text-xs"
            defaultValue={html}
          />
          <FormPendingBanner label="Saving accessible HTML…" />
          <FormSubmitButton pendingLabel="Saving…">
            Save accessible HTML
          </FormSubmitButton>
        </StatefulForm>
        {html ? (
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">
              Rendered preview (same HTML as the editor, not a cached URL)
            </p>
            <iframe
              title="Accessible HTML preview"
              className="min-h-[28rem] w-full rounded-md border bg-white"
              sandbox="allow-same-origin"
              srcDoc={html}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}