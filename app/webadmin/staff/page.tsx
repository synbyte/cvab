import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  inviteCourtAdminFromForm,
  sendStaffPasswordResetFromForm,
  disableCourtAdminFromForm,
} from "@/lib/actions/webadmin";
import { StatefulForm } from "@/components/ui/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";

export default async function StaffPage() {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const { data: profiles } = await admin
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Invite court admin</CardTitle>
        </CardHeader>
        <CardContent>
          <StatefulForm
            action={inviteCourtAdminFromForm}
            className="flex flex-col gap-3 md:flex-row md:items-end"
          >
            <div className="flex-1 space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="flex-1 space-y-1">
              <Label htmlFor="display_name">Display name</Label>
              <Input id="display_name" name="display_name" />
            </div>
            <div className="w-full md:w-auto space-y-2">
              <FormPendingBanner label="Sending invite email…" />
              <FormSubmitButton pendingLabel="Sending invite…">
                Send invite
              </FormSubmitButton>
            </div>
          </StatefulForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff accounts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(profiles ?? []).map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-2 border-b pb-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium">{p.email}</p>
                <p className="text-sm text-gray-500">
                  {p.display_name ?? "—"} · {p.role}
                </p>
              </div>
              <div className="flex gap-2">
                <StatefulForm action={sendStaffPasswordResetFromForm}>
                  <input type="hidden" name="email" value={p.email} />
                  <FormSubmitButton variant="outline" size="sm" pendingLabel="Sending…">
                    Reset password
                  </FormSubmitButton>
                </StatefulForm>
                {p.role === "court_admin" ? (
                  <StatefulForm action={disableCourtAdminFromForm}>
                    <input type="hidden" name="userId" value={p.id} />
                    <FormSubmitButton
                      variant="destructive"
                      size="sm"
                      pendingLabel="Disabling…"
                    >
                      Disable sign-in
                    </FormSubmitButton>
                  </StatefulForm>
                ) : null}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}