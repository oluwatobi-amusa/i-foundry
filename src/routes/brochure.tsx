import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Download } from "lucide-react";
import { BrochureBook } from "@/components/brochure-book";
import { HeroTexture } from "@/components/hero-texture";
import { Button } from "@/components/ui/button";
import { seoHead } from "@/seo.config";

export const Route = createFileRoute("/brochure")({
  head: () => seoHead("/brochure"),
  component: BrochurePage,
});

function BrochurePage() {
  const [open, setOpen] = useState(false);

  return (
    <section className="relative flex min-h-[calc(100dvh-var(--bar-h))] flex-col items-center justify-center gap-10 overflow-hidden bg-[#0a1728] px-5 py-8">
      <HeroTexture />
      <BrochureBook open={open} onOpenChange={setOpen} />
      <div className="relative flex flex-wrap items-center justify-center gap-4">
        <Button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="[--btn-bg:rgb(10_23_40/40%)] [--btn-border:#f2efe8] [--btn-fg:#f2efe8]"
        >
          <BookOpen aria-hidden="true" /> {open ? "Close brochure" : "Open brochure"}
        </Button>
        <Button asChild>
          <a href="/innovators-foundry-brochure.pdf" download>
            <Download aria-hidden="true" /> Download full brochure
          </a>
        </Button>
      </div>
    </section>
  );
}
