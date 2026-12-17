import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { saveAccessibleHtml } from "@/lib/actions/documents";
import { buildExternalAccessibleHtml } from "@/lib/documents/external-accessible-html";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BUCKET = "court-files";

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
            href={`/api/files/${doc.id}/accessible`}
            target="_blank"
            rel="noreferrer"
          >
            Preview accessible view
          </a>
          {doc.original_path || doc.external_url ? (
            <a className="text-blue-700 underline" href={`/api/files/${doc.id}`}>
              Original download
            </a>
          ) : null}
        </div>
        <form
          action={async (fd) => {
            "use server";
            await saveAccessibleHtml(params.id, fd.get("html") as string);
          }}
          className="space-y-3"
        >
          <Textarea
            name="html"
            className="min-h-[400px] font-mono text-xs"
            defaultValue={html}
          />
          <Button type="submit">Save accessible HTML</Button>
        </form>
      </CardContent>
    </Card>
  );
}