import { useRef, type ReactNode } from "react";
import { MotionConfig, motion, type Transition, type Variants } from "framer-motion";
import { useSiteReady } from "@/hooks/use-site-ready";
import { cn } from "@/lib/utils";

const transition: Transition = { delay: 0.3, duration: 0.8, ease: "easeInOut" };

const beam: Variants = {
  off: { opacity: 0.5, scaleX: 0.5 },
  on: { opacity: 1, scaleX: 1, transition },
};
const glow: Variants = {
  off: { scaleX: 0.5 },
  on: { scaleX: 1, transition },
};

/** Use on any motion element inside LampContainer to rise in as the lamp turns on. */
export const lampReveal: Variants = {
  off: { opacity: 0.5, y: 100 },
  on: { opacity: 1, y: 0, transition },
};

/** Lamp-lit hero. The light sits at the top and the children are laid out beneath it. */
export function LampContainer({
  children,
  className,
  backdrop,
}: {
  children: ReactNode;
  /** Decoration drawn over the light and behind the content. */
  backdrop?: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const lit = useSiteReady(root);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={root}
        initial="off"
        animate={lit ? "on" : "off"}
        className={cn(
          "relative isolate flex w-full flex-col items-center overflow-hidden bg-[#0a1728]",
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-14 isolate flex h-[26rem] scale-y-125 items-center justify-center"
        >
          <motion.div
            variants={beam}
            style={{
              originX: 1,
              backgroundImage:
                "conic-gradient(from 70deg at center top, #fe890d, transparent 50%, transparent)",
            }}
            className="absolute right-1/2 h-56 w-[min(30rem,48vw)]"
          >
            <div className="absolute bottom-0 left-0 h-40 w-full bg-[#0a1728] [mask-image:linear-gradient(to_top,white,transparent)]" />
            <div className="absolute bottom-0 left-0 h-full w-1/3 bg-[#0a1728] [mask-image:linear-gradient(to_right,white,transparent)]" />
          </motion.div>
          <motion.div
            variants={beam}
            style={{
              originX: 0,
              backgroundImage:
                "conic-gradient(from 290deg at center top, transparent, transparent 50%, #fe890d)",
            }}
            className="absolute left-1/2 h-56 w-[min(30rem,48vw)]"
          >
            <div className="absolute bottom-0 right-0 h-full w-1/3 bg-[#0a1728] [mask-image:linear-gradient(to_left,white,transparent)]" />
            <div className="absolute bottom-0 right-0 h-40 w-full bg-[#0a1728] [mask-image:linear-gradient(to_top,white,transparent)]" />
          </motion.div>
          <div className="absolute top-1/2 h-48 w-full translate-y-12 scale-x-150 bg-[#0a1728] blur-2xl" />
          <div className="absolute z-50 h-36 w-[min(28rem,70vw)] -translate-y-1/2 rounded-full bg-[#fe890d] opacity-50 blur-3xl" />
          <motion.div
            variants={glow}
            style={{ y: "-6rem" }}
            className="absolute z-30 h-36 w-[min(16rem,40vw)] rounded-full bg-[#fe890d] blur-2xl"
          />
          <motion.div
            variants={glow}
            style={{ y: "-7rem" }}
            className="absolute z-50 h-0.5 w-[min(30rem,80vw)] bg-[#fe890d]"
          />
          {/* Hides everything above the lamp line. */}
          <div className="absolute z-40 h-44 w-full -translate-y-[12.5rem] bg-[#0a1728]" />
        </div>

        {backdrop}

        <div className="relative z-50 flex w-full flex-col items-center px-5 pb-20 pt-44 text-center">
          {children}
        </div>
      </motion.div>
    </MotionConfig>
  );
}
