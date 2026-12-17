import { createClient } from "@/lib/supabase/server";
import { getRoleFromAppMetadata, type StaffRole } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export async function getStaffSession() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = getRoleFromAppMetadata(user?.app_metadata);
  return { user, role, supabase };
}

export async function requireStaff(minRole?: "webadmin" | "court_admin") {
  const { user, role, supabase } = await getStaffSession();
  if (!user || !role) redirect("/login");
  if (minRole === "webadmin" && role !== "webadmin") {
    redirect("/court-admin");
  }
  if (
    minRole === "court_admin" &&
    role !== "webadmin" &&
    role !== "court_admin"
  ) {
    redirect("/login");
  }
  return { user, role: role as StaffRole, supabase };
}