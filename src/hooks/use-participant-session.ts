import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  clearParticipantClientState,
  subscribeToParticipantSignOut,
} from "@/lib/participant-auth";
import { sessionState } from "@/lib/innovators.functions";

export type ParticipantDestination =
  | "/verify-email"
  | "/application"
  | "/payment"
  | "/dashboard";

type ParticipantSession = {
  status: "loading" | "authenticated" | "unauthenticated";
  destination: ParticipantDestination | null;
};

function destinationFrom(next: string | null): ParticipantDestination | null {
  if (
    next === "/verify-email" ||
    next === "/application" ||
    next === "/payment" ||
    next === "/dashboard"
  ) {
    return next;
  }
  return null;
}

export function useParticipantSession() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<ParticipantSession>({
    status: "loading",
    destination: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const result = await sessionState();
        if (cancelled) return;
        setSession({
          status: result.authenticated ? "authenticated" : "unauthenticated",
          destination: destinationFrom(result.next),
        });
      } catch {
        if (!cancelled) {
          setSession({ status: "unauthenticated", destination: null });
        }
      }
    }

    void refresh();

    function onFocus() {
      void refresh();
    }

    function onVisibilityChange() {
      if (!document.hidden) void refresh();
    }

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    const unsubscribe = subscribeToParticipantSignOut(() => {
      clearParticipantClientState(queryClient);
      setSession({ status: "unauthenticated", destination: null });
    });

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribe();
    };
  }, [queryClient]);

  return session;
}
