"use client";

import { useState } from "react";
import { requestSmsOtp, verifySmsOtp } from "@/lib/actions/sms";
import { SMS_CONSENT_TEXT } from "@/lib/sms/constants";
import { LoadingButton } from "@/components/ui/loading-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SmsOptInPage() {
  const [phone, setPhone] = useState("");
  const [phoneE164, setPhoneE164] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <main className="mx-auto max-w-md p-6 pt-24">
      <Card>
        <CardHeader>
          <CardTitle>SMS reminders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {done ? (
            <p className="text-green-700">
              You are subscribed. Reply STOP to opt out anytime.
            </p>
          ) : !phoneE164 ? (
            <>
              <div>
                <Label htmlFor="phone">Mobile number</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(360) 555-0100"
                />
              </div>
              <div className="flex items-start gap-2">
                <Checkbox
                  id="consent"
                  checked={consent}
                  onCheckedChange={(v) => setConsent(v === true)}
                />
                <Label htmlFor="consent" className="text-xs leading-snug font-normal">
                  {SMS_CONSENT_TEXT}
                </Label>
              </div>
              {error ? (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              ) : null}
              <LoadingButton
                className="w-full"
                pendingLabel="Sending code…"
                onClick={async () => {
                  setError(null);
                  const r = await requestSmsOtp(phone, consent);
                  if (r.error) setError(r.error);
                  else if (r.phoneE164) setPhoneE164(r.phoneE164);
                }}
              >
                Send verification code
              </LoadingButton>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600">Enter the code sent to your phone.</p>
              <div>
                <Label htmlFor="code">Verification code</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  inputMode="numeric"
                />
              </div>
              {error ? (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              ) : null}
              <LoadingButton
                className="w-full"
                pendingLabel="Verifying…"
                onClick={async () => {
                  setError(null);
                  const r = await verifySmsOtp(phoneE164, code);
                  if (r.error) setError(r.error);
                  else setDone(true);
                }}
              >
                Verify and subscribe
              </LoadingButton>
            </>
          )}
          <p className="text-xs text-gray-500">Reply STOP to opt out. Reply HELP for help.</p>
        </CardContent>
      </Card>
    </main>
  );
}