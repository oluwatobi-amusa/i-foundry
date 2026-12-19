import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Printer } from "lucide-react";

export const Route = createFileRoute("/brochure")({
  head: () => ({
    meta: [
      { title: "Programme Brochure — Innovators Foundry" },
      {
        name: "description",
        content:
          "Read the Innovators Foundry programme brochure: purpose, structure, outcomes, eligibility and ways to participate.",
      },
      { property: "og:title", content: "Programme Brochure — Innovators Foundry" },
      {
        property: "og:description",
        content: "Everything you need to know about the Innovators Foundry experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrochurePage,
});

const goals = [
  [
    "Accelerate youth potential & value",
    "Transform ambitious young adults into high-value, highly sought-after innovators and future founders.",
  ],
  [
    "Drive positive global & local impact",
    "Enable the next wave of leaders to create scalable solutions for industry and society.",
  ],
  [
    "Shift mindsets from theory to action",
    "Replace conventional learning with immersive practice, resilience, unconventional thinking and execution.",
  ],
];

function BrochurePage() {
  return (
    <article className="content-page brochure-page">
      <section className="content-hero">
        <div className="story-container story-section">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div>
              <p className="eyebrow">Programme brochure · 2026</p>
              <h1 className="content-title">
                The innovators
                <br />
                growth partner.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="print-hidden content-print-button"
            >
              <Printer /> Print / save PDF
            </button>
          </div>
        </div>
      </section>
      <div className="story-container story-section">
        <section className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <p className="eyebrow text-signal">The invitation</p>
          <div>
            <p className="font-display text-2xl font-bold leading-relaxed md:text-4xl">
              Innovators Foundry is a high-level, two-tier incubator for our next wave of young
              innovators, entrepreneurs and founders.
            </p>
            <p className="mt-8 max-w-3xl leading-8 text-muted-foreground">
              Participants scale ideas, develop prototypes and launch real products or startups
              under the guidance of expert innovators and leading entrepreneurs. We invite bright,
              ambitious young people who want to develop themselves, create positive impact and
              become people of high value.
            </p>
          </div>
        </section>
        <section className="mt-24 border-t border-border pt-10">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              ["08", "Weeks of discovery"],
              ["06", "Weeks of catalyst"],
              ["03", "Ways to participate"],
            ].map(([number, label]) => (
              <div key={label} className="border-l-4 border-signal pl-5">
                <p className="font-numeric text-6xl font-bold">{number}</p>
                <p className="mt-2 eyebrow text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-24">
          <p className="eyebrow text-signal">At a glance</p>
          <h2 className="mt-4 font-display text-4xl font-bold md:text-6xl">The two-tier journey</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="programme-card programme-card-discovery p-8 md:p-10">
              <p className="font-numeric text-sm font-bold">01 / DISCOVERY SUITE</p>
              <h3 className="mt-8 font-display text-3xl font-bold">8 weeks</h3>
              <p className="mt-5 leading-7">
                Self-discovery, idea validation, skill enhancement, missions and challenges.
              </p>
            </div>
            <div className="programme-card programme-card-catalyst p-8 md:p-10">
              <p className="font-numeric text-sm font-bold">02 / CATALYST SUITE</p>
              <h3 className="mt-8 font-display text-3xl font-bold">6 weeks</h3>
              <p className="mt-5 leading-7 text-muted-foreground">
                Growth mapping, portfolio creation, product development and product or startup
                launch.
              </p>
            </div>
          </div>
        </section>
        <section className="mt-24">
          <p className="eyebrow text-signal">Outcomes</p>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {[
              [
                "Idea development & startup launch",
                "Move from validated ideas to a market-ready minimum viable product, unique brand, real customers, sales and a final pitch.",
              ],
              [
                "Self-discovery & growth mapping",
                "Use intentional self-discovery, mindset training and an individual growth map to prepare for lasting success.",
              ],
              [
                "Technical knowledge & skill enhancement",
                "Solve technical problems, collaborate, research and communicate your process through projects, videos and articles.",
              ],
            ].map(([title, copy], index) => (
              <div key={title} className="grid gap-5 py-8 md:grid-cols-[80px_1fr_1.4fr]">
                <span className="font-numeric text-signal">0{index + 1}</span>
                <h3 className="font-display text-xl font-bold">{title}</h3>
                <p className="leading-7 text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-24">
          <p className="eyebrow text-signal">Our why</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {goals.map(([title, copy], index) => (
              <div key={title} className="content-card p-7">
                <span className="font-numeric text-4xl font-bold text-signal">0{index + 1}</span>
                <h3 className="mt-10 font-display text-xl font-bold">{title}</h3>
                <p className="mt-4 leading-7 text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-24 grid gap-8 border-y border-border py-10 md:grid-cols-3">
          <div>
            <p className="eyebrow text-muted-foreground">Format</p>
            <p className="mt-3 font-display text-xl font-bold">Hybrid + online</p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">Physical hubs</p>
            <p className="mt-3 font-display text-xl font-bold">Lagos + Abuja</p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">Eligibility</p>
            <p className="mt-3 font-display text-xl font-bold">Ages 13–25</p>
          </div>
        </section>
        <section className="print-hidden content-cta mt-24 p-8 md:flex md:items-center md:justify-between md:gap-8 md:p-12">
          <div>
            <p className="eyebrow text-signal">Ready to begin?</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Build your proof.</h2>
          </div>
          <Link to="/join" className="story-button mt-7 shrink-0 md:mt-0">
            Join the Innovators <ArrowRight />
          </Link>
        </section>
      </div>
    </article>
  );
}
