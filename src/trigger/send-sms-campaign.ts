import { task } from "@trigger.dev/sdk/v3";
import Twilio from "twilio";
import { createClient } from "@supabase/supabase-js";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

export const sendSmsCampaign = task({
  id: "send-sms-campaign",
  run: async (payload: { campaignId: string }) => {
    const admin = adminClient();
    const { data: campaign } = await admin
      .from("sms_campaigns")
      .select("*")
      .eq("id", payload.campaignId)
      .single();

    if (!campaign || campaign.status === "sent" || campaign.status === "cancelled") {
      return { skipped: true };
    }

    if (
      campaign.scheduled_at &&
      new Date(campaign.scheduled_at) > new Date()
    ) {
      return { skipped: true, reason: "not_due" };
    }

    const client = Twilio(
      process.env.TWILIO_ACCOUNT_SID!,
      process.env.TWILIO_AUTH_TOKEN!
    );
    const from = process.env.TWILIO_PHONE_NUMBER!;

    const { data: subs } = await admin
      .from("sms_subscribers")
      .select("*")
      .not("verified_at", "is", null)
      .is("opted_out_at", null);

    await admin
      .from("sms_campaigns")
      .update({ status: "sending" })
      .eq("id", payload.campaignId);

    for (const sub of subs ?? []) {
      try {
        const msg = await client.messages.create({
          to: sub.phone_e164,
          from,
          body: campaign.body,
        });
        await admin.from("sms_deliveries").insert({
          campaign_id: payload.campaignId,
          subscriber_id: sub.id,
          twilio_sid: msg.sid,
          status: msg.status,
        });
      } catch (e) {
        await admin.from("sms_deliveries").insert({
          campaign_id: payload.campaignId,
          subscriber_id: sub.id,
          status: "failed",
          error: e instanceof Error ? e.message : "failed",
        });
      }
    }

    await admin
      .from("sms_campaigns")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
      })
      .eq("id", payload.campaignId);

    return { sent: true };
  },
});
