"use server";

import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getTwilioClient, getTwilioVerifyServiceSid } from "@/lib/twilio/client";
import { dispatchSmsCampaign } from "@/lib/sms/dispatch-campaign";
import { tasks } from "@trigger.dev/sdk/v3";

import { SMS_CONSENT_TEXT } from "@/lib/sms/constants";

function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (input.startsWith("+") && digits.length >= 10) return `+${digits}`;
  return null;
}

export async function requestSmsOtp(phone: string, consent: boolean) {
  if (!consent) return { error: "Consent is required" };
  const phoneE164 = normalizePhone(phone);
  if (!phoneE164) return { error: "Enter a valid US phone number" };

  try {
    const client = getTwilioClient();
    const serviceSid = getTwilioVerifyServiceSid();
    await client.verify.v2.services(serviceSid).verifications.create({
      to: phoneE164,
      channel: "sms",
    });
    return { success: true, phoneE164 };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Failed to send code" };
  }
}

export async function verifySmsOtp(phoneE164: string, code: string) {
  try {
    const client = getTwilioClient();
    const serviceSid = getTwilioVerifyServiceSid();
    const check = await client.verify.v2
      .services(serviceSid)
      .verificationChecks.create({ to: phoneE164, code });

    if (check.status !== "approved") {
      return { error: "Invalid or expired code" };
    }

    const admin = createAdminClient();
    const hdrs = headers();
    const ip =
      hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      hdrs.get("x-real-ip") ??
      null;
    const now = new Date().toISOString();

    const { error } = await admin.from("sms_subscribers").upsert(
      {
        phone_e164: phoneE164,
        verified_at: now,
        consent_at: now,
        consent_text: SMS_CONSENT_TEXT,
        opted_out_at: null,
        opt_in_ip: ip,
        updated_at: now,
      },
      { onConflict: "phone_e164" }
    );

    if (error) return { error: error.message };
    return { success: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Verification failed" };
  }
}

export async function createSmsCampaign(formData: FormData) {
  const { user } = await requireStaff("court_admin");
  const body = formData.get("body") as string;
  const kind = (formData.get("kind") as "custom" | "reminder") || "custom";
  const scheduleRaw = formData.get("scheduled_at") as string;
  const sendNow = formData.get("send_now") === "on";

  if (!body?.trim()) return { error: "Message body is required" };
  if (body.length > 320) return { error: "Keep messages under 320 characters" };

  const admin = createAdminClient();
  const status = sendNow ? "scheduled" : scheduleRaw ? "scheduled" : "draft";
  const scheduledAt = sendNow
    ? new Date().toISOString()
    : scheduleRaw
      ? new Date(scheduleRaw).toISOString()
      : null;

  const { data, error } = await admin
    .from("sms_campaigns")
    .insert({
      body,
      kind,
      status,
      scheduled_at: scheduledAt,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  if (status === "scheduled" && scheduledAt) {
    try {
      await tasks.trigger("send-sms-campaign", { campaignId: data.id });
    } catch {
      // fall back to immediate send if Trigger not wired
      if (sendNow) await sendCampaignNow(data.id);
    }
  }

  revalidatePath("/court-admin/sms");
  revalidatePath("/webadmin");
  return { success: true, id: data.id };
}

export type FormActionState = { error?: string; success?: string };

export async function createSmsCampaignFromForm(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const result = await createSmsCampaign(formData);
  if (result.error) return { error: result.error };
  return { success: "Campaign saved." };
}

export async function sendCampaignFromForm(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const campaignId = formData.get("campaignId") as string;
  if (!campaignId) return { error: "Missing campaign" };
  const result = await sendCampaignNow(campaignId);
  if (result.error) return { error: result.error };
  return { success: "Send started." };
}

export async function sendCampaignNow(campaignId: string) {
  await requireStaff("court_admin");
  try {
    const result = await dispatchSmsCampaign(campaignId);
    revalidatePath("/court-admin/sms");
    revalidatePath("/webadmin");
    return { success: true, failed: "failed" in result ? result.failed : 0 };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Send failed" };
  }
}