import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import mentorsImage from "@/assets/mentors.jpeg";
import { SectionHeading } from "@/components/section-heading";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/become-a-mentor")({
  head: () => ({
    meta: [
      { title: "Become a Mentor or Partner — Innovators Foundry" },
      {
        name: "description",
        content:
          "Coach young innovators, share your expertise and partner with Innovators Foundry to shape Nigeria’s entrepreneurial future.",
      },
    ],
  }),
  component: BecomeAMentorPage,
});

const benefits = [
  [
    "Access untapped talent",
    "Connect early with Nigeria’s most ambitious young innovators before they enter the job market.",
  ],
  [
    "Boost innovation potential",
    "Benefit from fresh, dynamic solutions that challenge conventional industry thinking.",
  ],
  [
    "Demonstrate social impact",
    "Produce measurable youth development outcomes aligned with CSR goals.",
  ],
  [
    "Elevate brand leadership",
    "Position your organisation as a key investor in Africa’s entrepreneurial future.",
  ],
  [
    "Leverage media opportunities",
    "Showcase your innovation leadership through high-profile events that attract media attention.",
  ],
];

function EmptyApplicationDialog({ children }: { children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="min-h-40">
        <DialogTitle className="sr-only">Application</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}

function BecomeAMentorPage() {
  return (
    <div className="content-page mentor-page">
      <section className="content-hero">
        <div className="story-container story-section mentor-hero-grid">
          <div className="mentor-hero-copy">
          <p className="eyebrow text-signal">Mentors &amp; partners</p>
          <h1 className="content-title">
            Make a difference
            <br />
            <span className="text-signal">as a mentor.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
            Rising innovators need the expertise of mentors to build transformative solutions,
            answer pressing questions and move past the bottlenecks that keep them up at night.
          </p>
          <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">
            Our mentors engage in the Foundry’s core events, coach innovators, connect with them at
            mentor labs, and share insights and strategies with teams based on their projects and
            tasks. Join our network of mentors to shape the future and catalyse the growth of
            audacious youths.

          </p>
          <Link to="/become-a-mentor-registration" className="story-button mt-8">
              Apply to Become a Mentor <ArrowRight />
          </Link>
          </div>
          <img
            className="mentor-hero-image"
            src={mentorsImage}
            alt="Mentors sharing their experience with young innovators"
          />
        </div>
      </section>

      <section className="story-section story-container">
        <SectionHeading
          index="01"
          eyebrow="A shared future"
          title="Empower the next generation of Nigerian pioneers."
        />
        <p className="mt-8 max-w-3xl text-lg leading-8 text-muted-foreground">
          Innovators Foundry partners with visionary organisations to empower Nigeria’s brightest
          entrepreneurs through immersive innovation programmes, real-world challenges and
          world-class mentorship. Join us to unlock new possibilities, build future-ready solutions
          and shape Africa’s innovative landscape through impactful collaboration.
        </p>
        <EmptyApplicationDialog>
          <button className="story-button mt-8">
            Click to partner with us <ArrowRight />
          </button>
        </EmptyApplicationDialog>
      </section>

      <section className="story-navy">
        <div className="story-container story-section">
          <SectionHeading
            index="02"
            eyebrow="What we build together"
            title="What you gain as a mentor or partner."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map(([title, copy]) => (
              <article key={title} className="learning-card p-7 md:p-8">
                <Check className="size-5 text-signal" aria-hidden="true" />
                <h3 className="mt-5 font-display text-xl font-bold text-paper">{title}</h3>
                <p className="mt-4 leading-7 text-paper/65">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="story-section story-container">
        <SectionHeading
          index="03"
          eyebrow="Ways to partner"
          title="Bring real challenges into the Foundry."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <article className="programme-card programme-card-discovery p-7 md:p-10">
            <p className="eyebrow">Tier A</p>
            <h3 className="mt-3 font-display text-3xl font-bold">Anchor Corporate Partner</h3>
            <ul className="mt-7 divide-y divide-current/20">
              {[
                "Be recognised as the flagship partner across Innovators Foundry communications, the website and Demo Day events.",
                "Support programme delivery with a financial contribution aligned with your youth development mission.",
                "Initiate, sponsor and own a sector-based keystone project for young innovators to develop as prototypes.",
                "Co-design two to three challenge briefs based on real company challenges.",
                "Host an exclusive Innovation Safari at partner facilities for each cohort.",
                "Provide senior executives or engineers as mentors for Mentor Labs.",
                "Offer two to five competitive industry sprint opportunities per cohort.",
                "Headline sponsor Demo Day, with company-branded awards and media exposure.",
              ].map((item) => (
                <li key={item} className="flex gap-3 py-4 text-sm leading-6">
                  <Check className="mt-1 size-4 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
          <article className="programme-card programme-card-catalyst p-7 md:p-10">
            <p className="eyebrow">Tier C</p>
            <h3 className="mt-3 font-display text-3xl font-bold">Challenge Brief Partner</h3>
            <p className="mt-3 font-medium">Engage with innovators through real-world challenges.</p>
            <ul className="mt-7 divide-y divide-current/20">
              {[
                "Submit one real company challenge brief per cohort for participants to develop innovative solutions to.",
                "Join the Reverse Pitch Challenge in person or virtually, review solutions and select winning ideas.",
                "Gain brand presence across programme materials and participant portfolios during Challenge week.",
                "Co-sponsor an innovation prize of ₦500,000 to ₦1,000,000 to incentivise breakthrough solutions.",
              ].map((item) => (
                <li key={item} className="flex gap-3 py-4 text-sm leading-6">
                  <Check className="mt-1 size-4 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="story-navy">
        <div className="story-container story-section">
          <SectionHeading
            index="04"
            eyebrow="Build what comes next"
            title="Empower Nigerian pioneers and shape a vibrant innovation ecosystem."
          />
          <p className="mt-7 max-w-3xl leading-7 text-paper/70">
            Become a partner today and help co-create an ecosystem that transforms industries and
            drives sustainable growth.
          </p>
          <EmptyApplicationDialog>
            <button className="story-button mt-8">
              Click to partner with us <ArrowRight />
            </button>
          </EmptyApplicationDialog>
        </div>
      </section>
    </div>
  );
}


