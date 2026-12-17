import { bootstrapFromForm } from "@/lib/actions/webadmin";
import { StatefulForm } from "@/components/ui/action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";

export default function BootstrapPage() {
  return (
    <main className="mx-auto max-w-md pt-24 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Create first webadmin</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-gray-600">
            One-time setup. Requires <code>WEBADMIN_BOOTSTRAP_SECRET</code> in
            your environment. Remove or rotate this secret after use.
          </p>
          <StatefulForm action={bootstrapFromForm} className="space-y-3">
            <div>
              <Label htmlFor="secret">Bootstrap secret</Label>
              <Input id="secret" name="secret" type="password" required />
            </div>
            <div>
              <Label htmlFor="email">Your email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={12}
              />
            </div>
            <FormPendingBanner label="Creating your webadmin account…" />
            <FormSubmitButton pendingLabel="Creating account…" className="w-full">
              Create webadmin
            </FormSubmitButton>
          </StatefulForm>
        </CardContent>
      </Card>
    </main>
  );
}