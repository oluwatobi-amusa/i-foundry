import { Link, createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Globe,
  Hammer,
  MapPin,
  Sprout,
  Users,
} from "lucide-react";
import { GrainTexture, HeroTexture } from "@/components/hero-texture";
import launchRocket from "@/assets/launch-rocket.jpg";
import { seoHead } from "@/seo.config";
import { Button } from "@/components/ui/button";
import { LampContainer, lampReveal } from "@/components/ui/lamp";

export const Route = createFileRoute("/programme")({
  head: () => seoHead("/programme"),
  component: ProgrammePage,
});

const journey = ["Discover.", "Catalyst.", "Launch."];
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
const weeklyActivities = [
  {
    title: "Core Sessions & Immersive Missions",
    copy: "Embedded with the core principles and mindsets of an innovator (e.g. first principles, systems thinking, negotiating, etc.).",
    icon: Compass,
  },
  {
    title: "Knowledge",
    copy: "Innovators Foundry expands the initial knowledge of innovators, and exposes them to how such knowledge can be applied to their projects.",
    icon: BookOpen,
  },
  {
    title: "Real Projects",
    copy: "Participants choose co-workers or teams to do a deep dive with while they create unique solutions of their own.",
    icon: Hammer,
  },
  {
    title: "Mentorships & Community",
    copy: "Through labs and braindates, participants connect with our guild of mentors to learn further, and exchange ideas on their works and projects.",
    icon: Users,
  },
  {
    title: "Discovery & Growth",
    copy: "Each week in the foundry heralds a journey of discovery, innovation, collaborative building, and reflective exercises for participants.",
    icon: Sprout,
  },
];
const formats = [
  {
    title: "Physical hybrid",
    copy: "Join in Lagos or Abuja, with selected sessions hosted virtually to keep your learning connected and flexible.",
    icon: MapPin,
  },
  {
    title: "Fully online",
    copy: "Participate from anywhere through a complete online programme designed for collaboration and accountable progress.",
    icon: Globe,
  },
];
const eligibility = ["Ages 13–23", "Previous tech experience needed"];
// Keep the displayed fee in step with REGISTRATION_FEE_NGN, which sets the amount charged.
const paymentDetails = [
  "Register and submit your profile first, then pay to confirm your place.",
  "Pay securely through Paystack by card, bank or transfer.",
];

function ProgrammePage() {
  return (
    <div className="content-page programme-page">
      <section className="content-hero">
        <LampContainer
          className="min-h-[calc(100dvh-var(--bar-h))]"
          backdrop={<HeroTexture />}
        >
          {/* leading and capitalize need ! to beat the unlayered .content-page h1 rule. */}
          <motion.h1
            variants={lampReveal}
            className="section-heading text-[30px] md:text-[40px] font-medium leading-12! capitalize!"
          >
            Fourteen(14) weeks, Two(2) suites.
            <br />
            <span className="text-signal">One launch.</span>
          </motion.h1>
          <motion.p
            variants={lampReveal}
            className="mt-6 max-w-[520px] text-sm leading-[1.75] text-muted-foreground"
          >
            An immersive learning and building experience designed to replace passive theory with
            resilient thinking, real execution and visible proof.
          </motion.p>
          <motion.ol
            variants={lampReveal}
            aria-label="Programme journey"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm font-medium md:gap-x-5"
          >
            {journey.map((stage, index) => (
              <li key={stage} className="flex items-center gap-3 md:gap-5">
                {index > 0 && <ArrowRight className="size-4 text-signal" aria-hidden="true" />}
                {stage}
              </li>
            ))}
          </motion.ol>
        </LampContainer>
      </section>
      <section className="content-hero relative">
        <GrainTexture />
        <div className="story-section story-container relative grid gap-6 pb-20 pt-6 md:pb-28 md:grid-cols-2 lg:grid-cols-3">
          <ProgrammeCard
            startWeek={1}
            endWeek={8}
            title="Discovery Suite"
            lead="Build your foundation"
            copy="Understand yourself, discover stronger ideas, validate real needs and sharpen the skills to begin building."
            items={discovery}
            accent
          />
          <ProgrammeCard
            startWeek={9}
            endWeek={14}
            title="Catalyst Suite"
            lead="Beyond discovery"
            copy="Map your growth, build your public proof, develop a market-ready solution and prepare to launch."
            items={catalyst}
          />
          <article className="programme-card relative isolate flex min-h-[420px] items-end overflow-hidden md:col-span-2 lg:col-span-1">
            <img
              src={launchRocket}
              alt="Space shuttle lifting off above clouds of smoke and fire"
              className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_38%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-[#0a1728] to-transparent"
            />
            <h2 className="p-7 text-[32px]! font-medium text-paper md:p-8">Launch</h2>
          </article>
        </div>
      </section>
      <section className="story-navy" aria-labelledby="weekly-title">
        <div className="story-container story-section grid gap-12 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="self-start lg:sticky lg:top-12">
            {/* ! beats the unlayered .content-page h2 rule, as in the hero. */}
            <h2
              id="weekly-title"
              className="section-heading text-[30px]! md:text-[40px]! font-medium leading-12! capitalize!"
            >
              What each week <br />
              <span>looks like</span>
            </h2>
            <p className="mt-6 max-w-[520px] text-sm leading-[1.75]">
              Every week an innovator spends in the foundry is filled with intentional hands-on
              activities that lead our participants to discover their potential and then harness it.
            </p>
          </div>
          <ul className="divide-y divide-[#344151] border-y border-[#344151]">
            {weeklyActivities.map(({ title, copy, icon: Icon }) => (
              <li key={title} className="flex gap-5 py-7 md:gap-7 md:py-8">
                <Icon
                  className="mt-0.5 size-6 shrink-0 text-signal"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-xl font-medium">{title}</h3>
                  <p className="mt-2 max-w-[60ch] text-sm leading-[1.75]">{copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section
        className="story-section story-container pb-20 md:pb-28"
        aria-labelledby="joining-title"
      >
        <div className="grid overflow-hidden rounded-[22px] border border-[#344151] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="bg-[#122236] p-7 md:p-10 lg:p-12">
            <h2
              id="joining-title"
              className="section-heading text-[30px]! md:text-[40px]! font-medium leading-12! capitalize!"
            >
              Built to meet you <br />
              <span className="text-signal">where you are</span>
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-10">
              {formats.map(({ title, copy, icon: Icon }) => (
                <div key={title}>
                  <Icon className="size-6 text-signal" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-4 text-xl font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-[1.75] text-muted-foreground">{copy}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 border-t border-[#344151] pt-8">
              <h3 className="text-xl font-medium">Eligibility</h3>
              <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-sm">
                {eligibility.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <Check className="size-4 shrink-0 text-signal" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-col bg-[#f2efe8] p-7 text-[#0a1728] md:p-10">
            <h3 className="text-xl font-medium">Programme fee</h3>
            <p className="mt-4 font-numeric text-[56px] font-medium leading-none tracking-[-0.04em]">
              ₦15,000
            </p>
            <p className="mt-3 text-sm opacity-80">For the full 14-week programme</p>
            <ul className="mt-8 divide-y divide-current/15 border-t border-current/15 text-sm">
              {paymentDetails.map((item) => (
                <li key={item} className="py-3.5 leading-[1.6]">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Button asChild className="w-full">
                <Link to="/join">Register interest</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const TOTAL_WEEKS = 14;

function ProgrammeCard({
  startWeek,
  endWeek,
  title,
  lead,
  copy,
  items,
  accent = false,
}: {
  startWeek: number;
  endWeek: number;
  title: string;
  lead: string;
  copy: string;
  items: string[];
  accent?: boolean;
}) {
  return (
    <article
      className={`programme-card flex flex-col p-7 md:p-8 ${accent ? "programme-card-discovery" : "programme-card-catalyst"}`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="flex items-baseline gap-2">
          <span className="font-numeric text-[72px] font-medium leading-none tracking-[-0.05em]">
            {endWeek - startWeek + 1}
          </span>
          <span className="text-xl font-medium">weeks</span>
        </p>
        <p className="text-sm opacity-75">
          Weeks {startWeek}–{endWeek}
        </p>
      </div>
      {/* One segment per programme week, with this suite's weeks filled in. */}
      <div aria-hidden="true" className="mt-5 flex gap-1">
        {Array.from({ length: TOTAL_WEEKS }, (_, index) => (
          <span
            key={index}
            className={`h-1 flex-1 rounded-full ${index + 1 >= startWeek && index + 1 <= endWeek ? "bg-[#fe890d]" : "bg-current opacity-15"}`}
          />
        ))}
      </div>
      <h2 className="mt-8 text-[28px]! font-medium">{title}</h2>
      <p className="mt-3 font-medium">{lead}</p>
      <p className="programme-card-copy mt-2 text-sm leading-[1.75]">{copy}</p>
      <ul className="mt-auto divide-y divide-current/15 pt-6">
        {items.map((item) => (
          <li key={item} className="flex gap-3 py-3.5 text-sm">
            <Check className="size-4 shrink-0" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}
