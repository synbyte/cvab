"use client";

import { usePathname } from "next/navigation";
import { CopilotPopup } from "@copilotkit/react-ui";

export function StaffAwareCopilot() {
  const pathname = usePathname();
  const hide =
    pathname.startsWith("/webadmin") ||
    pathname.startsWith("/court-admin") ||
    pathname.startsWith("/login") ||
    pathname === "/bootstrap";

  if (hide) return null;

  return (
    <CopilotPopup
      instructions={
        "You are an assistant for the therapeutic courts information hub. Answer only with information you have. If you dont have the information, recommend the user to reach out to their case manager. All Drug Court documents also pertain to DOSA."
      }
      labels={{
        title: "Cousin Spinny",
        initial: "What can I help you find?",
      }}
    />
  );
}