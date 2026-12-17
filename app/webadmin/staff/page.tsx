import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { inviteCourtAdmin, sendStaffPasswordReset, setStaffDisabled } from "@/lib/actions/webadmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
          <form
            action={async (fd) => {
              "use server";
              const email = fd.get("email") as string;
              const name = fd.get("display_name") as string;
              await inviteCourtAdmin(email, name || undefined);
            }}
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
            <Button type="submit">Send invite</Button>
          </form>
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
                <form
                  action={async () => {
                    "use server";
                    await sendStaffPasswordReset(p.email);
                  }}
                >
                  <Button type="submit" variant="outline" size="sm">
                    Reset password
                  </Button>
                </form>
                {p.role === "court_admin" ? (
                  <form
                    action={async (fd) => {
                      "use server";
                      await setStaffDisabled(p.id, fd.get("ban") === "1");
                    }}
                  >
                    <input type="hidden" name="ban" value="1" />
                    <Button type="submit" variant="destructive" size="sm">
                      Disable sign-in
                    </Button>
                  </form>
                ) : null}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}