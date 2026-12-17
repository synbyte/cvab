"use client";

import { LoadingButton } from "@/components/ui/loading-button";

export function SignOutForm() {
  return (
    <LoadingButton
      variant="ghost"
      size="sm"
      pendingLabel="Signing out…"
      className="h-auto px-0 py-0 text-red-600 hover:bg-transparent hover:text-red-700"
      onClick={async () => {
        await fetch("/auth/signout", { method: "POST" });
        window.location.href = "/login";
      }}
    >
      Sign out
    </LoadingButton>
  );
}