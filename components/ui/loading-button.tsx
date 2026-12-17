"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LoadingButtonProps = ButtonProps & {
  pendingLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
};

export function LoadingButton({
  children,
  pendingLabel = "Please wait…",
  onClick,
  className,
  disabled,
  ...props
}: LoadingButtonProps) {
  const [loading, setLoading] = useState(false);

  return (
    <Button
      type="button"
      disabled={disabled || loading}
      className={cn(className)}
      aria-busy={loading}
      onClick={async (e) => {
        if (!onClick || loading) return;
        setLoading(true);
        try {
          await onClick(e);
        } finally {
          setLoading(false);
        }
      }}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}