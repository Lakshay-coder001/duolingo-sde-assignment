"use client";

import { TactileButton } from "@/components/ui/TactileButton";
import { useUiStore } from "@/store/ui-store";

/**
 * Opens the shared reset confirmation dialog. Used on `/settings` for mobile
 * where the right rail is hidden.
 */
export function ResetDemoProgressButton({ className = "" }: { className?: string }) {
  const openResetDialog = useUiStore((state) => state.openResetDialog);

  return (
    <TactileButton tone="red" className={`w-full ${className}`} onClick={openResetDialog}>
      Reset demo progress
    </TactileButton>
  );
}
