import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type ValueAnimationTransition,
} from "framer-motion";
import { useSiteReady } from "@/hooks/use-site-ready";
import { cn } from "@/lib/utils";

const HIDDEN = "polygon(0px 0px, 0px 0px, 0px 0px)";
const OPEN_THRESHOLD = 0.5;
/** Pointer travel, in pixels, below which a press counts as a tap. */
const TAP_DISTANCE = 6;

const turnEase = { duration: 0.9, ease: [0.3, 0.1, 0.2, 1] } as const;
const hintSpring = { type: "spring", stiffness: 260, damping: 22 } as const;
const shiftSpring = { type: "spring", stiffness: 140, damping: 22 } as const;
const tween = { duration: 0.2, ease: "easeOut" } as const;

type Point = [x: number, y: number];

/** Where the cover's corner rests when it is lifted as a hint. */
const hintPoint = (w: number, h: number): Point => [w * 0.8, h * 0.9];

/** Keep the dragged corner within reach of the spine, as real paper would be. */
function constrain(rawX: number, rawY: number, w: number, h: number): Point {
  let x = rawX;
  let y = Math.min(rawY, h);
  let d = Math.hypot(x, y - h);
  if (d > w) {
    x = (x / d) * w;
    y = h + ((y - h) / d) * w;
  }
  const diagonal = Math.hypot(w, h);
  d = Math.hypot(x, y);
  if (d > diagonal) {
    x = (x / d) * diagonal;
    y = (y / d) * diagonal;
  }
  return [x, y];
}

/** Cut a polygon along the fold line, keeping one side of it. */
function clipHalf(polygon: Point[], nx: number, ny: number, k: number, keepCorner: boolean) {
  const side = ([x, y]: Point) => x * nx + y * ny - k;
  const inside = (value: number) => (keepCorner ? value > 0 : value <= 0);
  const out: Point[] = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length] ?? a;
    const sa = side(a);
    const sb = side(b);
    if (inside(sa)) out.push(a);
    if (inside(sa) !== inside(sb)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

function toPolygon(points: Point[]) {
  if (points.length < 3) return HIDDEN;
  return `polygon(${points.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(", ")})`;
}

interface Fold {
  coverClip: string;
  flapClip: string;
  flapTransform: string;
  underShade: string;
  flapShade: string;
}

const CLOSED: Fold = {
  coverClip: "none",
  flapClip: HIDDEN,
  flapTransform: "none",
  underShade: "none",
  flapShade: "none",
};

/** The fold is the perpendicular bisector between the corner's resting place and where it is now. */
function computeFold(rawX: number, rawY: number, w: number, h: number): Fold {
  const [x, y] = constrain(rawX, rawY, w, h);
  const vx = w - x;
  const vy = h - y;
  const distance = Math.hypot(vx, vy);
  if (!w || distance < 0.5) return CLOSED;

  const nx = vx / distance;
  const ny = vy / distance;
  const k = ((w + x) / 2) * nx + ((h + y) / 2) * ny;

  const page: Point[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const cover = clipHalf(page, nx, ny, k, false);
  const flap = clipHalf(page, nx, ny, k, true).map(([px, py]): Point => {
    const s = px * nx + py * ny - k;
    return [px - 2 * s * nx, py - 2 * s * ny];
  });

  const a = 2 * nx * nx - 1;
  const b = 2 * nx * ny;
  const c = -2 * nx * ny;
  const d = 1 - 2 * ny * ny;
  const e = w * (1 - 2 * nx * nx) + 2 * k * nx;
  const f = -2 * nx * ny * w + 2 * k * ny;

  const angle = (Math.atan2(nx, -ny) * 180) / Math.PI;
  const depth = Math.min(1, distance / 80);
  const underLength = w * Math.abs(nx) + h * Math.abs(ny);
  const underStop = k - ((w / 2) * nx + (h / 2) * ny) + underLength / 2;
  const flapLength = 2 * w * Math.abs(nx) + h * Math.abs(ny);
  const flapStop = -(k - (h / 2) * ny) + flapLength / 2;

  return {
    coverClip: toPolygon(cover),
    flapClip: toPolygon(flap),
    flapTransform: `matrix(${a}, ${b}, ${c}, ${d}, ${e}, ${f})`,
    underShade: `linear-gradient(${angle}deg, rgba(10,23,40,${0.24 * depth}) ${underStop}px, rgba(10,23,40,0) ${underStop + 48}px)`,
    flapShade: `linear-gradient(${angle + 180}deg, rgba(10,23,40,${0.24 * depth}) ${flapStop}px, rgba(10,23,40,0) ${flapStop + 80}px)`,
  };
}

function useFoldStyle(fold: MotionValue<Fold>, key: keyof Fold) {
  return useTransform(fold, (value) => value[key]);
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  origin: Point;
  moved: boolean;
}

export interface BookPageCurlProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Front of the cover. */
  cover: ReactNode;
  /** Back of the cover, which becomes the left-hand page. */
  inside: ReactNode;
  /** The page beneath the cover. */
  page: ReactNode;
  /** Sizes the closed book; the open book is twice as wide. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A book whose cover peels back from its corner. Drag or tap it to turn the cover.
 * Pointer only: pair it with a labelled button that sets `open` for keyboard users.
 */
export function BookPageCurl({
  open,
  onOpenChange,
  cover,
  inside,
  page,
  className,
  style,
}: BookPageCurlProps) {
  const reduce = useReducedMotion() ?? false;
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const interacted = useRef(false);
  const settled = useRef(open);
  const ready = useSiteReady(stage);

  const w = useMotionValue(0);
  const h = useMotionValue(0);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const shift = useMotionValue(0);

  const fold = useTransform(() => computeFold(px.get(), py.get(), w.get(), h.get()));
  const coverClip = useFoldStyle(fold, "coverClip");
  const flapClip = useFoldStyle(fold, "flapClip");
  const flapTransform = useFoldStyle(fold, "flapTransform");
  const underShade = useFoldStyle(fold, "underShade");
  const flapShade = useFoldStyle(fold, "flapShade");

  /** On wide screens an open book moves right by half a page, which centres the spread. */
  const restingShift = useCallback(
    (isOpen: boolean) =>
      isOpen && window.matchMedia("(min-width: 768px)").matches ? w.get() / 2 : 0,
    [w],
  );

  const moveCorner = useCallback(
    (target: Point, transition: ValueAnimationTransition<number>, liftY?: number) => {
      const [x, y] = constrain(px.get(), py.get(), w.get(), h.get());
      px.set(x);
      py.set(y);
      animate(px, target[0], transition);
      animate(py, liftY === undefined ? [y, target[1]] : [y, liftY, target[1]], transition);
    },
    [px, py, w, h],
  );

  const settle = useCallback(
    (next: boolean, lift = false) => {
      settled.current = next;
      moveCorner(
        [next ? -w.get() : w.get(), h.get()],
        reduce ? tween : turnEase,
        lift && !reduce ? h.get() * 0.72 : undefined,
      );
      animate(shift, restingShift(next), reduce ? tween : shiftSpring);
    },
    [h, moveCorner, reduce, restingShift, shift, w],
  );

  // Fold geometry is in pixels, so follow the rendered size and rest there.
  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => {
      if (node.offsetWidth === w.get() && node.offsetHeight === h.get()) return;
      drag.current = null;
      w.set(node.offsetWidth);
      h.set(node.offsetHeight);
      px.jump(settled.current ? -w.get() : w.get());
      py.jump(h.get());
      shift.jump(restingShift(settled.current));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [h, px, py, restingShift, shift, w]);

  // Follow changes made from outside, such as the button.
  useEffect(() => {
    if (settled.current === open) return;
    interacted.current = true;
    settle(open, true);
  }, [open, settle]);

  // Lift the corner once to show that the cover can be turned.
  useEffect(() => {
    if (reduce || !ready) return;
    const timer = window.setTimeout(() => {
      if (interacted.current) return;
      const [x, y] = hintPoint(w.get(), h.get());
      const options = { duration: 1.6, times: [0, 0.3, 0.6, 1] };
      animate(px, [w.get(), x, x, w.get()], options);
      animate(py, [h.get(), y, y, h.get()], options);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [h, px, py, ready, reduce, w]);

  function finish(next: boolean, lift = false) {
    settle(next, lift);
    if (next !== open) onOpenChange(next);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return;
    interacted.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const [x, y] = constrain(px.get(), py.get(), w.get(), h.get());
    px.jump(x);
    py.jump(y);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: open ? [-w.get(), h.get()] : [x, y],
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) < TAP_DISTANCE) return;
    state.moved = true;
    px.set(state.origin[0] + dx);
    py.set(state.origin[1] + dy);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.type === "pointercancel") return finish(open);
    if (!state.moved) return finish(!open, true);
    const [x] = constrain(px.get(), py.get(), w.get(), h.get());
    finish(x < w.get() * (open ? -OPEN_THRESHOLD : OPEN_THRESHOLD));
  }

  function handleHover(event: PointerEvent<HTMLDivElement>, entering: boolean) {
    if (event.pointerType !== "mouse" || drag.current || open) return;
    interacted.current = true;
    moveCorner(
      entering ? hintPoint(w.get(), h.get()) : [w.get(), h.get()],
      reduce ? tween : hintSpring,
    );
  }

  return (
    <div
      ref={stage}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerEnter={(event) => handleHover(event, true)}
      onPointerLeave={(event) => handleHover(event, false)}
      onDragStart={(event) => event.preventDefault()}
      style={style}
      className={cn(
        "relative cursor-grab touch-none select-none active:cursor-grabbing",
        className,
      )}
    >
      <motion.div style={{ x: shift }} className="absolute inset-0">
        <div className="absolute inset-0">{page}</div>
        {/* Shadow the lifted cover casts on the page */}
        <motion.div
          aria-hidden="true"
          style={{ backgroundImage: underShade }}
          className="pointer-events-none absolute inset-0"
        />
        {/* Front of the cover, cut off at the fold */}
        <motion.div style={{ clipPath: coverClip }} className="absolute inset-0">
          {cover}
        </motion.div>
        {/* Back of the cover, mirrored over the fold */}
        <motion.div style={{ clipPath: flapClip }} className="absolute inset-0">
          <motion.div
            style={{ transform: flapTransform, transformOrigin: "0 0" }}
            className="absolute inset-0"
          >
            {inside}
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ backgroundImage: flapShade }}
            className="pointer-events-none absolute inset-y-0 -left-full w-[200%]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
