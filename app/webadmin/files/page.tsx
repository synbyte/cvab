import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function WebadminFilesPage() {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const { data: docs } = await admin
    .from("documents")
    .select("*")
    .order("sort_order");

  return (
    <Card>
      <CardHeader>
        <CardTitle>All documents</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Source</th>
              </tr>
            </thead>
            <tbody>
              {(docs ?? []).map((d) => (
                <tr key={d.id} className="border-b">
                  <td className="py-2 pr-4">{d.title}</td>
                  <td className="py-2 pr-4">
                    <Badge
                      variant={
                        d.accessibility_status === "processed"
                          ? "success"
                          : d.accessibility_status === "failed"
                            ? "destructive"
                            : "warning"
                      }
                    >
                      {d.accessibility_status}
                    </Badge>
                  </td>
                  <td className="py-2 pr-4 text-gray-600">
                    {d.external_url ? "External URL" : d.original_path ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}