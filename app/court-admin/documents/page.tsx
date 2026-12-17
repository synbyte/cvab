import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  uploadDocumentFromForm,
  deleteDocumentFromForm,
  reprocessDocumentFromForm,
} from "@/lib/actions/documents";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActionForm } from "@/components/ui/action-form";

export const maxDuration = 60;

export default async function DocumentsAdminPage() {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { data: docs } = await admin
    .from("documents")
    .select("*")
    .order("sort_order");

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Upload document</CardTitle>
        </CardHeader>
        <CardContent>
          <ActionForm
            action={uploadDocumentFromForm}
            submitLabel="Upload"
            pendingLabel="Uploading…"
            pendingBanner="Uploading file and generating accessible HTML…"
          >
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" placeholder="Form title" />
            </div>
            <div>
              <Label htmlFor="file">File (PDF, DOCX, image)</Label>
              <Input id="file" name="file" type="file" required />
            </div>
            <p className="text-xs text-gray-500">
              Uploads rebuild an accessible HTML page from the file (text,
              photos, QR images). With AI Gateway configured it uses a vision
              model to organize contacts and sections. Always review before
              treating it as ADA-ready — it is not a tagged PDF.
            </p>
          </ActionForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>DC/DOSA documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(docs ?? []).map((d) => (
            <div
              key={d.id}
              className="flex flex-col gap-2 border-b pb-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium">{d.title}</p>
                <Badge
                  variant={
                    d.accessibility_status === "processed"
                      ? "success"
                      : d.accessibility_status === "needs_review"
                        ? "warning"
                        : d.accessibility_status === "failed"
                          ? "destructive"
                          : "secondary"
                  }
                >
                  {d.accessibility_status}
                </Badge>
                {d.accessibility_notes ? (
                  <p className="mt-1 max-w-md text-xs text-gray-500">
                    {d.accessibility_notes}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/court-admin/documents/${d.id}`}>Review HTML</Link>
                </Button>
                <ActionForm
                  action={reprocessDocumentFromForm}
                  submitLabel="Reprocess"
                  pendingLabel="Reprocessing…"
                  pendingBanner="Re-running accessibility conversion…"
                  submitVariant="outline"
                  submitSize="sm"
                  extraFields={
                    <input type="hidden" name="documentId" value={d.id} />
                  }
                />
                <ActionForm
                  action={deleteDocumentFromForm}
                  submitLabel="Delete"
                  pendingLabel="Deleting…"
                  submitVariant="destructive"
                  submitSize="sm"
                  extraFields={
                    <input type="hidden" name="documentId" value={d.id} />
                  }
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}