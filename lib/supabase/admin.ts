import { createClient } from "@supabase/supabase-js";

/** Service role — server-only. Never import from client components. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase admin env vars");
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      // Next.js caches fetch() in GET route handlers; storage HTML would stay stale after reprocess.
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}