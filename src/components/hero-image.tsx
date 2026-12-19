import { useRef, useState } from "react";
import firstVideo from "@/assets/Youth_collaborating_in_innovatio…_28a116ac.mp4";
import secondVideo from "@/assets/Youth_collaborating_in_innovatio…_6e9930d1.mp4";

const heroPlaylist = [firstVideo, secondVideo];

export function HeroImage() {
  const [videoIndex, setVideoIndex] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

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
          autoPlay={index === 0}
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
