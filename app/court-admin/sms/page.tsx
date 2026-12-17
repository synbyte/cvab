import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createSmsCampaignFromForm,
  sendCampaignFromForm,
} from "@/lib/actions/sms";
import { StatefulForm } from "@/components/ui/action-form";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SmsAdminPage() {
  await requireStaff("court_admin");
  const admin = createAdminClient();
  const { count: subscriberCount } = await admin
    .from("sms_subscribers")
    .select("*", { count: "exact", head: true })
    .not("verified_at", "is", null)
    .is("opted_out_at", null);

  const { data: campaigns } = await admin
    .from("sms_campaigns")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-8">
      <p className="text-sm text-gray-600">
        Opted-in subscribers: <strong>{subscriberCount ?? 0}</strong>. Avoid
        case-specific PHI in messages.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Compose SMS</CardTitle>
        </CardHeader>
        <CardContent>
          <StatefulForm action={createSmsCampaignFromForm} className="space-y-4">
            <div>
              <Label htmlFor="body">Message</Label>
              <Textarea
                id="body"
                name="body"
                required
                maxLength={320}
                rows={4}
                placeholder="General program reminder (no names or case details)"
              />
            </div>
            <div>
              <Label htmlFor="kind">Type</Label>
              <select
                id="kind"
                name="kind"
                className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm"
              >
                <option value="custom">Custom</option>
                <option value="reminder">Reminder</option>
              </select>
            </div>
            <div>
              <Label htmlFor="scheduled_at">Schedule (optional)</Label>
              <Input id="scheduled_at" name="scheduled_at" type="datetime-local" />
            </div>
            <div className="flex items-center gap-2">
              <input id="send_now" name="send_now" type="checkbox" />
              <Label htmlFor="send_now">Send immediately</Label>
            </div>
            <FormPendingBanner label="Saving or sending SMS campaign…" />
            <FormSubmitButton pendingLabel="Working…">Save / send</FormSubmitButton>
          </StatefulForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent campaigns</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(campaigns ?? []).map((c) => (
            <div key={c.id} className="border-b pb-3 text-sm">
              <Badge className="mb-1">{c.status}</Badge>
              <p>{c.body}</p>
              {c.status === "draft" || c.status === "scheduled" ? (
                <StatefulForm action={sendCampaignFromForm} className="mt-2 space-y-1">
                  <input type="hidden" name="campaignId" value={c.id} />
                  <FormPendingBanner label="Sending messages to subscribers…" />
                  <FormSubmitButton
                    size="sm"
                    variant="outline"
                    pendingLabel="Sending…"
                  >
                    Send now
                  </FormSubmitButton>
                </StatefulForm>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}