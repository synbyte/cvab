"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export function StaffAwareFooter() {
  const pathname = usePathname();
  const hide =
    pathname.startsWith("/webadmin") ||
    pathname.startsWith("/court-admin") ||
    pathname.startsWith("/login") ||
    pathname === "/bootstrap";

  if (hide) return null;
  return <Footer />;
}