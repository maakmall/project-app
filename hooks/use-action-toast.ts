"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type ToastableState = { success?: string; error?: string } | undefined;

/** Shows a toast whenever a Server Action returns a new success or error message. */
export function useActionToast(state: ToastableState) {
  useEffect(() => {
    if (state?.success) toast.success(state.success);
    else if (state?.error) toast.error(state.error);
  }, [state]);
}
