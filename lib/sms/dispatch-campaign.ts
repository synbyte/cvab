import { createAdminClient } from "@/lib/supabase/admin";
import { getTwilioClient, getTwilioFromNumber } from "@/lib/twilio/client";

export async function dispatchSmsCampaign(campaignId: string) {
  const admin = createAdminClient();
  const { data: campaign } = await admin
    .from("sms_campaigns")
    .select("*")
    .eq("id", campaignId)
    .single();
  if (!campaign) throw new Error("Campaign not found");
  if (campaign.status === "sent" || campaign.status === "cancelled") {
    return { skipped: true as const };
  }

  const { data: subs } = await admin
    .from("sms_subscribers")
    .select("*")
    .not("verified_at", "is", null)
    .is("opted_out_at", null);

  if (!subs?.length) throw new Error("No opted-in subscribers");

  const client = getTwilioClient();
  const from = getTwilioFromNumber();

  await admin
    .from("sms_campaigns")
    .update({ status: "sending", updated_at: new Date().toISOString() })
    .eq("id", campaignId);

  let failed = 0;
  for (const sub of subs) {
    try {
      const msg = await client.messages.create({
        to: sub.phone_e164,
        from,
        body: campaign.body,
      });
      await admin.from("sms_deliveries").insert({
        campaign_id: campaignId,
        subscriber_id: sub.id,
        twilio_sid: msg.sid,
        status: msg.status,
      });
    } catch (e) {
      failed++;
      await admin.from("sms_deliveries").insert({
        campaign_id: campaignId,
        subscriber_id: sub.id,
        status: "failed",
        error: e instanceof Error ? e.message : "send failed",
      });
    }
  }

  await admin
    .from("sms_campaigns")
    .update({
      status: "sent",
      sent_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", campaignId);

  return { failed };
}