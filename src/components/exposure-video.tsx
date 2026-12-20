import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import exposureVideo from "@/assets/Real people. Real problems.mp4";
import brandPattern from "@/assets/Brand Pattern.svg";
import { usePreloadedVideo } from "@/components/preloaded-video";

export function ExposureVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const videoSource = usePreloadedVideo(exposureVideo);

  useEffect(() => {
    const root = video.current?.closest(".foundry-home");
    if (!root) return;
    const activation = (event: Event) => {
      if ((event as CustomEvent<{ id: string }>).detail?.id !== "exposure") video.current?.pause();
    };
    root.addEventListener("landing-section-activate", activation);
    return () => root.removeEventListener("landing-section-activate", activation);
  }, []);

  return (
    <div className="story-visual visual-exposure exposure-video-container">
      <div className="exposure-video-frame" style={{ backgroundImage: `url("${brandPattern}")` }}>
        <div className="exposure-video-player">
          <video
            ref={video}
            src={videoSource}
            controls
            playsInline
            preload="metadata"
            aria-label="Real people. Real problems."
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            onEnded={() => setPaused(true)}
          />
          {paused && (
            <button
              type="button"
              className="exposure-play-button"
              aria-label="Play Real people. Real problems. video"
              onClick={() => {
                if (!video.current) return;
                video.current.muted = false;
                void video.current.play().catch(() => setPaused(true));
              }}
            >
              <Play size={28} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
