import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { uploadDocument, deleteDocument, reprocessDocument } from "@/lib/actions/documents";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
          <form
            action={async (fd) => {
              "use server";
              await uploadDocument(fd);
            }}
            className="space-y-3"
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
              Uploads run an accessibility pass to generate an HTML companion.
              Review is required before treating content as ADA-ready.
            </p>
            <Button type="submit">Upload</Button>
          </form>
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
                        : "secondary"
                  }
                >
                  {d.accessibility_status}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/court-admin/documents/${d.id}`}>Review HTML</Link>
                </Button>
                <form
                  action={async () => {
                    "use server";
                    await reprocessDocument(d.id);
                  }}
                >
                  <Button type="submit" variant="outline" size="sm">
                    Reprocess
                  </Button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await deleteDocument(d.id);
                  }}
                >
                  <Button type="submit" variant="destructive" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}