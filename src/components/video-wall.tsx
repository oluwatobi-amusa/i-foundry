import { useEffect, useRef } from "react";

import innovationVideo from "@/assets/nigerian-innovators-hackathon.mp4.asset.json";

const panels = [
  { label: "Build", detail: "Code + prototype", position: "object-center", delay: 0 },
  {
    label: "Exchange",
    detail: "Ideas + collaboration",
    position: "object-[65%_center]",
    delay: 1.8,
  },
  { label: "Launch", detail: "Pitch + impact", position: "object-[35%_center]", delay: 3.6 },
];

export function VideoWall() {
  const videos = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    videos.current.forEach((video, index) => {
      if (!video) return;
      const panel = panels[index];
      if (!panel) return;
      const setStart = () => {
        if (video.duration > panel.delay) video.currentTime = panel.delay;
      };
      video.addEventListener("loadedmetadata", setStart, { once: true });
    });
  }, []);

  return (
    <div className="video-wall" aria-label="Young Nigerian innovators building together">
      {panels.map((panel, index) => (
        <figure
          key={panel.label}
          className="group relative min-h-[230px] overflow-hidden border-2 border-foreground bg-ink md:min-h-0"
        >
          <video
            ref={(node) => {
              videos.current[index] = node;
            }}
            className={`absolute inset-0 size-full object-cover grayscale transition duration-700 group-hover:grayscale-0 ${panel.position}`}
            src={innovationVideo.url}
            controls
            muted
            playsInline
            preload="metadata"
          />
          <div className="absolute inset-0 bg-video-shade" />
          <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-paper">
            <span className="font-display text-xl font-bold uppercase">{panel.label}</span>
            <span className="font-numeric text-[10px] uppercase">{panel.detail}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
