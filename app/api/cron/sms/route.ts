import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { dispatchSmsCampaign } from "@/lib/sms/dispatch-campaign";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: campaigns } = await admin
    .from("sms_campaigns")
    .select("id")
    .eq("status", "scheduled")
    .lte("scheduled_at", now);

  const results: string[] = [];
  for (const c of campaigns ?? []) {
    await dispatchSmsCampaign(c.id);
    results.push(c.id);
  }

  return NextResponse.json({ processed: results.length, ids: results });
}