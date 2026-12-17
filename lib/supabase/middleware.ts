import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getRoleFromAppMetadata, isStaffRole } from "@/lib/auth/roles";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isStaffRoute =
    pathname.startsWith("/webadmin") || pathname.startsWith("/court-admin");
  const isLogin = pathname === "/login";

  const role = getRoleFromAppMetadata(user?.app_metadata);

  if (isStaffRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isStaffRoute && user && !isStaffRole(role)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("error", "unauthorized");
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/webadmin") && role === "court_admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/court-admin";
    return NextResponse.redirect(url);
  }

  if (isLogin && user && isStaffRole(role)) {
    const url = request.nextUrl.clone();
    url.pathname =
      role === "webadmin" ? "/webadmin" : "/court-admin";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}