import { useEffect, useRef } from "react";
import exposureVideo from "@/assets/Real people. Real problems.mp4";
import tabletBg from "@/assets/tablet_bg.svg";
import { usePreloadedVideo } from "@/components/preloaded-video";
import VideoPlayer from "@/components/ui/video-player";

export function ExposureVideo() {
  const video = useRef<HTMLVideoElement | null>(null);
  const videoSource = usePreloadedVideo(exposureVideo);

  // Pause when the visitor moves to another landing section.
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
    <div className="exposure-video-container">
      {/* tablet_bg.svg shows as a 5px border around the player. */}
      <div className="exposure-video-frame" style={{ backgroundImage: `url("${tabletBg}")` }}>
        {/* Concentric corners: frame radius 12px − 5px padding = 7px. */}
        <VideoPlayer
          ref={video}
          src={videoSource}
          label="Real people. Real problems."
          className="mx-0 max-w-none rounded-[7px]"
        />
      </div>
    </div>
  );
}
