"use client";

import { usePathname } from "next/navigation";

export function StaffAwareAnnouncements({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hide =
    pathname.startsWith("/webadmin") ||
    pathname.startsWith("/court-admin") ||
    pathname.startsWith("/login") ||
    pathname === "/bootstrap";

  if (hide) return null;
  return <>{children}</>;
}