import { useEffect, useRef, useState } from "react";
import firstVideo from "@/assets/Youth_collaborating_in_innovatio…_28a116ac.mp4";
import secondVideo from "@/assets/Youth_collaborating_in_innovatio…_6e9930d1.mp4";

const heroPlaylist = [firstVideo, secondVideo];

export function HeroImage() {
  const [videoIndex, setVideoIndex] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const activeRef = useRef(false);

  useEffect(() => {
    const section = videoRefs.current[0]?.closest<HTMLElement>("#hero");
    const root = section?.closest(".foundry-home");
    if (!root) return;
    const activate = (event: Event) => {
      const active = (event as CustomEvent<{ id: string }>).detail?.id === "hero";
      activeRef.current = active;
      videoRefs.current.forEach((video, index) => {
        if (!video) return;
        if (!active) video.pause();
        else if (index === videoIndex) void video.play().catch(() => undefined);
      });
    };
    root.addEventListener("landing-section-activate", activate);
    return () => root.removeEventListener("landing-section-activate", activate);
  }, [videoIndex]);

  const playNextVideo = async () => {
    const nextIndex = (videoIndex + 1) % heroPlaylist.length;
    const nextVideo = videoRefs.current[nextIndex];

    if (nextVideo) {
      nextVideo.currentTime = 0;
      try {
        await nextVideo.play();
        const activateNextVideo = () => setVideoIndex(nextIndex);

        if ("requestVideoFrameCallback" in nextVideo) {
          nextVideo.requestVideoFrameCallback(activateNextVideo);
        } else {
          requestAnimationFrame(activateNextVideo);
        }
      } catch (error) {
        console.error("Unable to start the next hero video", error);
      }
    }
  };

  return (
    <>
      {heroPlaylist.map((videoSource, index) => (
        <video
          key={videoSource}
          ref={(video) => {
            videoRefs.current[index] = video;
          }}
          className={`hero-background-video${index === videoIndex ? " is-active" : ""}`}
          src={videoSource}
          autoPlay={false}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onEnded={index === videoIndex ? playNextVideo : undefined}
        />
      ))}
      <div className="hero-video-overlay" aria-hidden="true" />
    </>
  );
}
