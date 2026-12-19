import { createContext, useContext } from "react";

export const VideoSources = createContext<Record<string, string> | null>(null);

export function usePreloadedVideo(source: string | undefined) {
  const sources = useContext(VideoSources);
  return source ? (sources?.[source] ?? source) : undefined;
}
