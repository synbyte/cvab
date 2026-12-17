import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  saveAnnouncementFromForm,
  deleteAnnouncementFromForm,
} from "@/lib/actions/announcements";
import { StatefulForm } from "@/components/ui/action-form";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AnnouncementsPage() {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { data: items } = await admin
    .from("announcements")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>New announcement</CardTitle>
        </CardHeader>
        <CardContent>
          <StatefulForm
            action={saveAnnouncementFromForm}
            className="grid gap-4 md:grid-cols-2"
          >
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="kind">Kind</Label>
              <select
                id="kind"
                name="kind"
                className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm"
                defaultValue="banner"
              >
                <option value="banner">Banner (short strip)</option>
                <option value="modal">Modal (larger notice)</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title (modal recommended)</Label>
              <Input id="title" name="title" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <select
                id="severity"
                name="severity"
                className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm"
                defaultValue="info"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="body">Body</Label>
              <Textarea id="body" name="body" required rows={4} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="starts_at">Starts at</Label>
              <Input id="starts_at" name="starts_at" type="datetime-local" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ends_at">Ends at</Label>
              <Input id="ends_at" name="ends_at" type="datetime-local" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hero_image">Hero image (modal)</Label>
              <Input id="hero_image" name="hero_image" type="file" accept="image/*" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hero_alt">Hero alt text</Label>
              <Input id="hero_alt" name="hero_alt" placeholder="Required if image added" />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <input id="is_active" name="is_active" type="checkbox" defaultChecked />
              <Label htmlFor="is_active">Active</Label>
            </div>
            <div className="md:col-span-2 space-y-2">
              <FormPendingBanner label="Publishing announcement…" />
              <FormSubmitButton pendingLabel="Publishing…">Publish</FormSubmitButton>
            </div>
          </StatefulForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(items ?? []).map((a) => (
            <div key={a.id} className="border-b pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{a.kind}</Badge>
                <Badge variant="outline">{a.severity}</Badge>
                {a.is_active ? <Badge variant="success">Active</Badge> : null}
              </div>
              <p className="mt-1 font-medium">{a.title ?? "—"}</p>
              <p className="text-sm text-gray-600 line-clamp-2">{a.body}</p>
              <StatefulForm action={deleteAnnouncementFromForm} className="mt-2">
                <input type="hidden" name="announcementId" value={a.id} />
                <FormSubmitButton
                  variant="destructive"
                  size="sm"
                  pendingLabel="Deleting…"
                >
                  Delete
                </FormSubmitButton>
              </StatefulForm>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}