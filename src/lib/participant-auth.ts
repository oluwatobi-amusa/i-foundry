import type { QueryClient } from "@tanstack/react-query";

import {
  PARTICIPANT_SIGN_OUT_KEY,
  clearParticipantStorage,
} from "./participant-storage";

export const PARTICIPANT_SIGN_OUT_CHANNEL = "if-participant-sign-out";

export function clearParticipantClientState(queryClient: QueryClient) {
  void queryClient.cancelQueries({ queryKey: ["innovator-dashboard"] });
  queryClient.removeQueries({ queryKey: ["innovator-dashboard"] });
  clearParticipantStorage();
}

export function broadcastParticipantSignOut() {
  if (typeof window === "undefined") return;

  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(PARTICIPANT_SIGN_OUT_CHANNEL);
    channel.postMessage({ type: "sign-out" });
    channel.close();
  }

  window.localStorage.setItem(
    PARTICIPANT_SIGN_OUT_KEY,
    `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );
}

export function subscribeToParticipantSignOut(onSignOut: () => void) {
  if (typeof window === "undefined") return () => {};

  let channel: BroadcastChannel | null = null;
  if ("BroadcastChannel" in window) {
    channel = new BroadcastChannel(PARTICIPANT_SIGN_OUT_CHANNEL);
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === "sign-out") onSignOut();
    };
  }

  function onStorage(event: StorageEvent) {
    if (event.key === PARTICIPANT_SIGN_OUT_KEY) onSignOut();
  }

  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("storage", onStorage);
    channel?.close();
  };
}
