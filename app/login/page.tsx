"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getRoleFromAppMetadata } from "@/lib/auth/roles";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useSearchParams();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: signError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signError) {
      setLoading(false);
      setError(signError.message);
      return;
    }

    await supabase.auth.refreshSession();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const role = getRoleFromAppMetadata(user?.app_metadata);

    const next = params.get("next");
    const dest =
      next ??
      (role === "webadmin"
        ? "/webadmin"
        : role === "court_admin"
          ? "/court-admin"
          : "/");

    router.push(dest);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gray-100 p-4 pt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Staff sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" aria-busy={loading}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            {error || params.get("error") ? (
              <p className="text-sm text-red-600" role="alert">
                {error ??
                  (params.get("error") === "unauthorized"
                    ? "You do not have staff access."
                    : "Sign in failed.")}
              </p>
            ) : null}
            {loading ? (
              <p className="text-sm text-gray-600 flex items-center gap-2" role="status">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Signing you in…
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={loading} aria-busy={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}