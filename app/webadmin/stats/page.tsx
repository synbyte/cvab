import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { subDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function StatsPage() {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const since = subDays(new Date(), 30).toISOString();

  const [
    { count: subscriberCount },
    { count: optOutCount },
    { count: docCount },
    { count: views30 },
    { count: smsSent30 },
    { count: failedAda },
    { data: recentCampaigns },
  ] = await Promise.all([
    admin
      .from("sms_subscribers")
      .select("*", { count: "exact", head: true })
      .not("verified_at", "is", null)
      .is("opted_out_at", null),
    admin
      .from("sms_subscribers")
      .select("*", { count: "exact", head: true })
      .not("opted_out_at", "is", null),
    admin.from("documents").select("*", { count: "exact", head: true }),
    admin
      .from("document_events")
      .select("*", { count: "exact", head: true })
      .gte("created_at", since),
    admin
      .from("sms_deliveries")
      .select("*", { count: "exact", head: true })
      .gte("created_at", since)
      .neq("status", "failed"),
    admin
      .from("documents")
      .select("*", { count: "exact", head: true })
      .eq("accessibility_status", "failed"),
    admin
      .from("sms_campaigns")
      .select("id, body, status, sent_at, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const tiles = [
    { label: "SMS subscribers (opted in)", value: subscriberCount ?? 0 },
    { label: "Opt-outs (all time)", value: optOutCount ?? 0 },
    { label: "Documents", value: docCount ?? 0 },
    { label: "Doc views/downloads (30d)", value: views30 ?? 0 },
    { label: "SMS deliveries (30d)", value: smsSent30 ?? 0 },
    { label: "Failed accessibility jobs", value: failedAda ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <Card key={t.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {t.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{t.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent SMS campaigns</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {(recentCampaigns ?? []).map((c) => (
            <div key={c.id} className="border-b pb-2">
              <p className="font-medium">{c.status}</p>
              <p className="text-gray-600 line-clamp-2">{c.body}</p>
              <p className="text-xs text-gray-400">
                {c.sent_at ?? c.created_at}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}