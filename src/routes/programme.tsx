import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";

export const Route = createFileRoute("/programme")({
  head: () => ({
    meta: [
      { title: "The Programme — Innovators Foundry" },
      {
        name: "description",
        content:
          "Explore the 14-week Discovery and Catalyst journey from self-discovery and idea validation to product launch.",
      },
      { property: "og:title", content: "The Programme — Innovators Foundry" },
      {
        property: "og:description",
        content: "A structured journey from raw potential to market-ready products and founders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgrammePage,
});

const discovery = [
  "Self-discovery and mindset training",
  "Idea discovery and validation",
  "Technical skill enhancement",
  "Team missions and innovation challenges",
];
const catalyst = [
  "Individual growth mapping",
  "Portfolio and personal brand creation",
  "Product design and development",
  "Customer acquisition, sales and final pitch",
];

function ProgrammePage() {
  return (
    <div className="content-page programme-page">
      <section className="content-hero">
        <div className="story-container story-section">
          <p className="eyebrow text-signal">The programme</p>
          <h1 className="content-title">
            14 weeks.
            <br />
            Two suites.
            <br />
            <span className="text-signal">One launch.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
            An immersive learning and building experience designed to replace passive theory with
            resilient thinking, real execution and visible proof.
          </p>
        </div>
      </section>
      <section className="story-section story-container">
        <SectionHeading index="01" eyebrow="The journey" title="Discover. Catalyse. Launch." />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <ProgrammeCard
            number="08"
            title="Discovery Suite"
            label="Weeks"
            copy="The foundation: understand yourself, discover stronger ideas, validate real needs and sharpen the skills to begin building."
            items={discovery}
            accent
          />
          <ProgrammeCard
            number="06"
            title="Catalyst Suite"
            label="Weeks"
            copy="The acceleration: map your growth, build your public proof, develop a market-ready solution and prepare to launch."
            items={catalyst}
          />
        </div>
      </section>
      <section className="story-navy">
        <div className="story-container story-section">
          <SectionHeading
            index="02"
            eyebrow="How you learn"
            title="Work that looks like the real world."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              [
                "BUILD",
                "Solve real technical problems and turn creative thinking into useful projects.",
              ],
              [
                "SHOW",
                "Create videos and articles that explain your process, decisions and outcomes.",
              ],
              [
                "CONNECT",
                "Work with industry leaders, founders and technocrats, with internship pathways.",
              ],
            ].map(([title, copy]) => (
              <div key={title} className="learning-card p-8 md:p-10">
                <h3 className="text-3xl font-bold text-signal">
                  {title && title.charAt(0) + title.slice(1).toLowerCase()}
                </h3>
                <p className="mt-8 leading-7 text-paper/65">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="story-section story-container">
        <SectionHeading
          index="03"
          eyebrow="Participation"
          title="Built to meet you where you are."
        />
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <div className="border-l-4 border-signal pl-6">
            <h3 className="font-display text-2xl font-bold">Physical hybrid</h3>
            <p className="mt-4 leading-7 text-muted-foreground">
              Join in Lagos or Abuja, with selected sessions hosted virtually to keep your learning
              connected and flexible.
            </p>
          </div>
          <div className="border-l-4 border-signal pl-6">
            <h3 className="font-display text-2xl font-bold">Fully online</h3>
            <p className="mt-4 leading-7 text-muted-foreground">
              Participate from anywhere through a complete online programme designed for
              collaboration and accountable progress.
            </p>
          </div>
        </div>
        <div className="content-cta mt-16 p-8 md:flex md:items-center md:justify-between md:gap-8 md:p-12">
          <div>
            <p className="eyebrow">Eligibility</p>
            <h2 className="mt-3 font-display text-3xl font-bold">Ambitious. Bright. Aged 13–25.</h2>
          </div>
          <Link to="/join" className="story-button mt-8 shrink-0 md:mt-0">
            Register interest <ArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

function ProgrammeCard({
  number,
  title,
  label,
  copy,
  items,
  accent = false,
}: {
  number: string;
  title: string;
  label: string;
  copy: string;
  items: string[];
  accent?: boolean;
}) {
  return (
    <article
      className={`programme-card p-7 md:p-10 ${accent ? "programme-card-discovery" : "programme-card-catalyst"}`}
    >
      <div className="flex items-end justify-between">
        <span className="font-numeric text-7xl font-bold">{number}</span>
        <span className="eyebrow mb-2">{label}</span>
      </div>
      <h2 className="mt-10 font-display text-3xl font-bold">{title}</h2>
      <p className="mt-4 leading-7 programme-card-copy">{copy}</p>
      <ul className="mt-8 divide-y divide-current/20">
        {items.map((item) => (
          <li key={item} className="flex gap-3 py-4 text-sm">
            <Check className="size-4 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}
