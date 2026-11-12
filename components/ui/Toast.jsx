"use client";

import { useStore } from "@/components/StoreProvider";

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-lg border border-line bg-panel px-4 py-3 text-sm shadow-xl">
      ✓ {toast}
    </div>
  );
}
