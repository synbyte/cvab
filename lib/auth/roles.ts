export type StaffRole = "webadmin" | "court_admin";

export function getRoleFromAppMetadata(
  appMetadata: Record<string, unknown> | undefined
): StaffRole | null {
  const role = appMetadata?.role;
  if (role === "webadmin" || role === "court_admin") return role;
  return null;
}

export function isStaffRole(role: StaffRole | null): boolean {
  return role === "webadmin" || role === "court_admin";
}