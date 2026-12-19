import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import exposureVideo from "@/assets/Real people. Real problems.mp4";
import { VideoSources } from "@/components/preloaded-video";

const imageAssets = import.meta.glob<string>("/src/assets/**/*.{png,jpg,jpeg,webp,avif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function SiteLoader({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"loading" | "leaving" | "ready">("loading");
  const [progress, setProgress] = useState(0);
  const [videos, setVideos] = useState<Record<string, string>>({});
  const [mediaReady, setMediaReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const objectUrls: string[] = [];
    const timers: number[] = [];
    let disposed = false;
    let animation = 0;
    let displayed = 0;
    let target = 0;
    let finished = false;
    let completed = 0;
    const started = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function delay(callback: () => void, milliseconds: number) {
      timers.push(
        window.setTimeout(() => {
          if (!disposed) callback();
        }, milliseconds),
      );
    }

    // Image decoding includes offscreen and later journey-stage images, not just visible images.
    function loadImage(source: string) {
      return new Promise<void>((resolve) => {
        const image = new Image();
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          image.onload = null;
          image.onerror = null;
          signal.removeEventListener("abort", finish);
          resolve();
        };
        signal.addEventListener("abort", finish, { once: true });
        image.onload = () => {
          void image
            .decode()
            .catch(() => {})
            .then(finish);
        };
        image.onerror = finish;
        image.src = source;
        if (image.complete)
          void image
            .decode()
            .catch(() => {})
            .then(finish);
      });
    }

    const sources: Record<string, string> = {};
    async function loadVideo(source: string) {
      try {
        const response = await fetch(source, { signal });
        if (!response.ok) throw new Error("Video unavailable");
        const blob = await response.blob();
        if (signal.aborted || disposed) return;
        const url = URL.createObjectURL(blob);
        objectUrls.push(url);
        sources[source] = url;
      } catch {
        // A failed or timed-out download falls back to the original streaming source.
      }
    }

    const tasks = [
      ...[...new Set(Object.values(imageAssets))].map(loadImage),
      loadVideo(exposureVideo),
      document.fonts.ready,
      ...(["/", "/programme", "/brochure", "/join"] as const).map((to) =>
        router.preloadRoute({ to }),
      ),
    ];
    for (const task of tasks) {
      void Promise.resolve(task)
        .catch(() => {})
        .then(() => {
          completed += 1;
          target = Math.max(target, Math.round((completed / tasks.length) * 94));
        });
    }

    function finishLoading() {
      if (finished || disposed) return;
      finished = true;
      setVideos({ ...sources });
      setMediaReady(true);
      delay(
        () => {
          target = 100;
        },
        Math.max(0, (reducedMotion ? 0 : 1800) - (performance.now() - started)),
      );
    }

    // Slow networks and broken assets must never trap visitors behind the loader.
    delay(() => {
      controller.abort();
      finishLoading();
    }, 20000);
    void Promise.allSettled(tasks).then(finishLoading);

    let lastFrame = started;
    function tick(now: number) {
      if (disposed) return;
      const elapsed = Math.min(now - lastFrame, 64);
      lastFrame = now;
      if (reducedMotion) displayed = target;
      else displayed = Math.min(target, displayed + elapsed * (target === 100 ? 0.06 : 0.045));
      setProgress(Math.floor(displayed));
      if (displayed >= 100) {
        delay(
          () => {
            setPhase("leaving");
            delay(
              () => {
                setPhase("ready");
                document.body.style.overflow = previousOverflow;
              },
              reducedMotion ? 0 : 650,
            );
          },
          reducedMotion ? 0 : 250,
        );
        return;
      }
      animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(animation);
      timers.forEach(clearTimeout);
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      document.body.style.overflow = previousOverflow;
    };
  }, [router]);

  return (
    <VideoSources.Provider value={mediaReady ? videos : null}>
      <div
        className={`site-loaded-content ${phase === "loading" ? "is-loading" : ""}`}
        inert={phase !== "ready"}
        aria-busy={phase !== "ready"}
      >
        {children}
      </div>
      {phase !== "ready" && (
        <div className={`site-loader ${phase === "leaving" ? "is-leaving" : ""}`}>
          <div className="site-loader-brand" aria-hidden="true">
            Innovators Foundry
          </div>
          <div
            className="site-loader-progress"
            role="progressbar"
            aria-label="Loading Innovators Foundry"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span className="site-loader-number">{String(progress).padStart(2, "0")}</span>
            <span className="site-loader-percent">%</span>
          </div>
          <p className="site-loader-caption">
            {progress === 100 ? "Ready to build." : "Something starts with curiosity."}
          </p>
          <div className="site-loader-track" aria-hidden="true">
            <div className="site-loader-fill" style={{ width: `${progress}%` }} />
            <span className="site-loader-marker" style={{ left: `${progress}%` }} />
          </div>
          <div className="site-loader-footer" aria-hidden="true">
            <span>From potential to possibility</span>
            <span>Loading your next chapter</span>
          </div>
        </div>
      )}
    </VideoSources.Provider>
  );
}
