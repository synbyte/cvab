import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { getRoleFromAppMetadata } from "@/lib/auth/roles";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const role = getRoleFromAppMetadata(user?.app_metadata);
      const dest =
        next !== "/"
          ? next
          : role === "webadmin"
            ? "/webadmin"
            : role === "court_admin"
              ? "/court-admin"
              : "/";
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}