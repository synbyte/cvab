import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const from = (form.get("From") as string)?.trim();
  const body = ((form.get("Body") as string) ?? "").trim().toUpperCase();

  if (from) {
    const admin = createAdminClient();
    if (body === "STOP" || body === "UNSUBSCRIBE") {
      await admin
        .from("sms_subscribers")
        .update({
          opted_out_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("phone_e164", from);
    } else if (body === "START" || body === "UNSTOP") {
      await admin
        .from("sms_subscribers")
        .update({
          opted_out_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("phone_e164", from);
    }
  }

  const twiml =
    body === "HELP"
      ? `<Response><Message>Therapeutic Courts info: reply STOP to opt out. For help contact your case manager.</Message></Response>`
      : body === "STOP"
        ? `<Response><Message>You are unsubscribed. Reply START to opt back in.</Message></Response>`
        : `<Response></Response>`;

  return new NextResponse(twiml, {
    headers: { "Content-Type": "text/xml" },
  });
}