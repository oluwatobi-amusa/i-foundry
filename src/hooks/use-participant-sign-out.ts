import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  broadcastParticipantSignOut,
  clearParticipantClientState,
  subscribeToParticipantSignOut,
} from "@/lib/participant-auth";
import { logoutInnovator } from "@/lib/innovators.functions";

export function useParticipantSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remoteHandledAt = useRef(0);

  useEffect(() => {
    return subscribeToParticipantSignOut(() => {
      const now = Date.now();
      if (now - remoteHandledAt.current < 750) return;
      remoteHandledAt.current = now;

      clearParticipantClientState(queryClient);
      toast.success("You've been signed out.");
      void navigate({ to: "/sign-in", replace: true });
    });
  }, [navigate, queryClient]);

  async function signOut() {
    setError("");
    setBusy(true);

    try {
      await logoutInnovator();
    } catch (cause) {
      console.error(
        "[participant sign-out] request failed",
        cause instanceof Error ? cause.message : "Unknown error",
      );
      setError("We couldn't sign you out. Please try again.");
      return;
    } finally {
      setBusy(false);
    }

    clearParticipantClientState(queryClient);
    broadcastParticipantSignOut();
    toast.success("You've been signed out.");
    await navigate({ to: "/sign-in", replace: true });
  }

  return { signOut, busy, error };
}
