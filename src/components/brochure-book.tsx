import type { CSSProperties, ReactNode } from "react";
import { BookPageCurl } from "@/components/ui/book-page-curl";
import { cn } from "@/lib/utils";
import brandPattern from "@/assets/Brand Pattern.svg";
import logo from "@/assets/logo variants/Logo V2 blue.png";

/** Page width follows the free viewport height, and on wide screens leaves room for two pages. */
const bookSize = {
  "--page-w": "max(250px, min(78vw, 390px, (100dvh - var(--bar-h) - 190px) * 0.74))",
  "--spread-w":
    "max(250px, min((100vw - 160px) / 2, 390px, (100dvh - var(--bar-h) - 190px) * 0.74))",
} as CSSProperties;

export function BrochureBook({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <BookPageCurl
      open={open}
      onOpenChange={onOpenChange}
      style={bookSize}
      className="aspect-[0.74] w-(--page-w) md:w-(--spread-w)"
      cover={<Cover />}
      inside={
        <Paper className="rounded-l-[10px]">
          <p
            aria-hidden={!open}
            className="hidden h-full items-center text-[clamp(18px,1.75vw,25px)] font-medium leading-[1.3] tracking-[-0.02em] md:flex"
          >
            <span>
              <Intro />
            </span>
          </p>
        </Paper>
      }
      page={
        <Paper className="rounded-r-[10px] shadow-[3px_3px_0_#d9d5cb,6px_6px_0_#c9c5bb,0_30px_60px_rgb(0_0_0/45%)]">
          <div aria-hidden={!open} className="flex h-full flex-col justify-center gap-4">
            <p className="text-base font-medium leading-snug md:hidden">
              <Intro />
            </p>
            <p className="text-sm leading-[1.65] md:text-[15px] md:leading-[1.75]">
              Participants scale ideas, develop prototypes and launch real products or startups
              under the guidance of expert innovators and leading entrepreneurs. We invite bright,
              ambitious young people who want to develop themselves, create positive impact and
              become people of high value.
            </p>
          </div>
        </Paper>
      }
    />
  );
}

function Intro() {
  return (
    <>
      Innovators Foundry is a high-level, two-tier incubator for our next wave of young innovators,
      entrepreneurs and founders.
    </>
  );
}

function Paper({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div className={cn("absolute inset-0 bg-[#f2efe8] p-6 text-[#0a1728] md:p-[10%]", className)}>
      {children}
    </div>
  );
}

function Cover() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-l-[3px] rounded-r-[10px] bg-[#fe890d] text-[#0a1728]">
      <div className="flex flex-1 flex-col p-6 md:p-[9%]">
        <img
          draggable={false}
          src={logo}
          alt="Innovators Foundry"
          className="-ml-3 h-14 w-36 object-cover"
        />
        <div className="mt-auto pb-2">
          <h1 className="text-[clamp(44px,calc(var(--page-w)*0.17),66px)] font-bold leading-none tracking-[-0.045em]">
            Brochure
          </h1>
          <p className="mt-3 text-sm font-medium">The innovators growth partner.</p>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="h-[26%] shrink-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${brandPattern}")` }}
      />
      {/* Spine crease */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-5 bg-linear-to-r from-[#0a1728]/30 via-[#0a1728]/5 to-transparent"
      />
    </div>
  );
}
