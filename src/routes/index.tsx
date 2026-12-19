import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { HeroImage } from "@/components/hero-image";
import { ExposureVideo } from "@/components/exposure-video";
import { SectionBridge } from "@/components/section-bridge";
import { HeadingParticleReveals } from "@/components/heading-particle-reveals";
import { LandingSections } from "@/components/landing-sections";
import { SectionNavigation } from "@/components/section-navigation";
import { LoopingFields } from "@/components/looping-fields";
import { OutcomesScroll } from "@/components/outcomes-scroll";
import restlessMinds from "@/assets/restless_minds.webp";
import artificialIntelligence from "@/assets/artificial intelligence.jpg";
import fmcg from "@/assets/FMCG.jpg";
import automobile from "@/assets/automobile.jpg";
import realEstate from "@/assets/realestate.jpg";
import agriculture from "@/assets/agriculture.jpg";
import energy from "@/assets/energy.jpg";
import health from "@/assets/health.jpg";
import financeBusiness from "@/assets/finance and business.jpg";
import lagosMap from "@/assets/Lagos.png";
import abujaMap from "@/assets/Abuja.png";
import africaMap from "@/assets/Africa.png";
import realProduct from "@/assets/real product.jpg";
import portfolio from "@/assets/portfolio.jpg";
import growthMap from "@/assets/growth map.jpg";
import opportunities from "@/assets/opportunities.jpg";
import problemIcon from "@/assets/problem.png";
import ideaIcon from "@/assets/idea.png";
import prototypeIcon from "@/assets/prototype.png";
import productIcon from "@/assets/product.png";
import launchIcon from "@/assets/rocket.png";
import {
  ImagePlaceholder,
  JoinButton,
  JourneySection,
  SectionLabel,
} from "@/components/home-story";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Innovators Foundry — Build what comes next" },
      {
        name: "description",
        content:
          "An immersive programme for ambitious young Africans aged 13–23, turning curiosity into skills, ideas into products, and potential into proof.",
      },
      { property: "og:title", content: "Innovators Foundry — Build what comes next" },
      {
        property: "og:description",
        content: "Stop waiting. Start building. Discover the Innovators Foundry journey.",
      },
    ],
  }),
  component: HomePage,
});
const fields = [
  { label: "Artificial Intelligence", image: artificialIntelligence },
  { label: "FMCG", image: fmcg },
  { label: "Automobile", image: automobile },
  { label: "Real estate", image: realEstate },
  { label: "Agriculture", image: agriculture },
  { label: "Energy", image: energy },
  { label: "Health", image: health },
  { label: "Finance and Business", image: financeBusiness },
];
const identities = [
  ["Explorer", "Discovers meaningful problems and opportunities."],
  ["Innovator", "Designs and tests solutions."],
  ["Founder", "Builds a sustainable venture or initiative."],
  ["Catalyst", "Scales impact and helps others grow."],
];
const outcomes = [
  {
    title: "A real product",
    copy: "Market-ready MVP, validated product or startup.",
    image: realProduct,
  },
  {
    title: "A portfolio",
    copy: "Projects, research, prototypes and documented work you can actually show.",
    image: portfolio,
  },
  {
    title: "A growth map",
    copy: "A clearer understanding of your strengths, mindset and direction.",
    image: growthMap,
  },
  {
    title: "Opportunities",
    copy: "Exposure to internships, mentors and industry networks.",
    image: opportunities,
  },
];
function HomePage() {
  return (
    <div className="foundry-home" id="top">
      <SectionNavigation />
      <LandingSections />
      <HeadingParticleReveals />
      <section id="hero" className="hero-story video-hero" aria-labelledby="hero-title">
        <HeroImage />
        <div className="story-container hero-content">
          <div className="hero-copy">
            <SectionLabel>For the next generation of African builders</SectionLabel>
            <h1 id="hero-title" className="text-3xl md:text-4xl font-bold capitalize pt-8 pb-2">
              Build what comes <span>next.</span>
            </h1>
            <p>
              An immersive programme for ambitious young Africans ready to turn curiosity into
              skills, ideas into products, and potential into proof.
            </p>
            <div className="story-actions">
              <JoinButton />
            </div>
          </div>
          <SectionBridge href="#mindset" className="hero-scroll">
            This is where your next chapter begins.
          </SectionBridge>
        </div>
      </section>
      <section id="mindset" className="story-paper story-section">
        <div className="story-container mindset-grid">
          <ImagePlaceholder
            label="A space for restless minds"
            variant="mindset"
            src={restlessMinds}
            alt="A young explorer in an astronaut helmet surrounded by glowing lights"
          />
          <div>
            <SectionLabel>01 / Not another classroom.</SectionLabel>
            <h2
              id="mindset-title"
              className="section-heading text-2xl md:text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2"
            >
              You were not built to sit still.
            </h2>
            <p>
              You have ideas. Questions. Things you want to change. Innovators Foundry gives you the
              environment, skills and people to start building.
            </p>
            <SectionBridge href="#journey" className="mindset-bridge">
            Your potential is the starting point. Discover the journey ahead.
          </SectionBridge>
          </div>
          
        </div>
      </section>
      <JourneySection />
      <section className="story-paper story-section future-section" id="future">
        <div className="story-container">
          <div className="future-header">
            <div className="future-intro">
              <SectionLabel>03 / Follow your curiosity</SectionLabel>
              <h2 className="section-heading text-2xl md:text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2">
                Explore what’s shaping the future.
              </h2>
              <p>
                Find the problems that move you. Discover the possibilities ahead.
              </p>
            </div>
            <SectionBridge href="#build">
              Now take one idea from possibility to reality.
            </SectionBridge>
          </div>
          <LoopingFields>
            {fields.map((field, i) => (
              <article className={`future-field field-${i}`} key={field.label}>
                <ImagePlaceholder label={field.label} variant={`field-${i}`} src={field.image} />
                <div>
                  <span>0{i + 1}</span>
                  <h3>{field.label}</h3>
                </div>
              </article>
            ))}
          </LoopingFields>
        </div>
      </section>
      <section className="story-navy story-section" id="build">
        <div className="story-container">
          <SectionLabel>04 / From idea → reality</SectionLabel>
          <div className="build-header">
            <div className="build-copy">
              <h2 className="section-heading text-2xl md:text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2">
                Don’t just learn it. <span>Build it.</span>
              </h2>
              <p>
                Research a problem. Test an idea. Create a solution. Put it in front of real people.
              </p>
            </div>
            <SectionBridge href="#transformation">See who you become along the way.</SectionBridge>
          </div>
          <ol className="build-path">
            {[
              { step: "Problem", icon: problemIcon },
              { step: "Idea", icon: ideaIcon },
              { step: "Prototype", icon: prototypeIcon },
              { step: "Product", icon: productIcon },
              { step: "Launch", icon: launchIcon },
            ].map(({ step, icon }, i) => (
              <li key={step}>
                <img
                  className="build-step-icon"
                  src={icon}
                  alt=""
                  width={100}
                  height={100}
                  loading="eager"
                />
                <span className="build-step-number">0{i + 1}</span>
                <h3>{step}</h3>
              </li>
            ))}
          </ol>
          <p className="build-footnote">Something you made. Something that matters.</p>
        </div>
      </section>
      <section className="story-section transformation-section" id="transformation">
        <div className="story-container">
          <SectionLabel>05 / More than a new skill</SectionLabel>
          <h2 className="section-heading text-2xl md:text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2">
            Watch who you become.
          </h2>
          <ol className="identity-path">
            {identities.map(([title, copy], i) => (
              <li key={title}>
                <span className="identity-node">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
          <SectionBridge href="#outcomes">Leave with the work to prove your growth.</SectionBridge>
        </div>
      </section>
      <section className="story-paper story-section outcomes-section" id="outcomes">
        <OutcomesScroll />
        <div className="outcomes-heading">
          <div className="story-container">
          <SectionLabel>06 / Potential, with proof</SectionLabel>
          <h2 className="section-heading text-2xl md:text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2">
            Leave with more than knowledge.
          </h2>
          </div>
        </div>
        <div className="outcomes-scenes">
            {outcomes.map(({ title, copy, image }, i) => (
              <article className="outcome-scene" key={title}>
                <img className="outcome-scene-image"
                  src={image}
                  alt={title}
                  loading="lazy" />
                <div className="outcome-scene-shade" aria-hidden="true" />
                <div className="outcome-scene-copy story-container">
                  <span className="outcome-number">0{i + 1}</span>
                  <p className="text-2xl font-bold leading-9 md:leading-10">{title}</p>
                  <p className="text-white">{copy}</p>
                  {i === outcomes.length - 1 && (
                    <SectionBridge href="#exposure">Take your new skills into the real world.</SectionBridge>
                  )}
                </div>
              </article>
            ))}
        </div>
      </section>
      <section className="story-section exposure-section" id="exposure">
        <div className="story-container">
          <SectionLabel>07 / Real people. Real problems.</SectionLabel>
          <div className="exposure-header">
            <div className="grid gap-2">
              <h2 className="section-heading text-3xl font-bold leading-9 md:leading-10 pt-8 pb-2">
              The world becomes your classroom.
              </h2>
              <p> Meet the people building Africa’s future — inside startups, research labs, manufacturing facilities and innovation hubs.</p>
            </div>
            <SectionBridge href="#programme">
            Make room for these experiences in your life.
          </SectionBridge>
          </div>
          <ExposureVideo />
        </div>
      </section>
      <section className="story-paper story-section format-section" id="programme">
        <div className="story-container">
          <div className="section-intro">
            <div>
              <SectionLabel>08 / Make room for your ambition</SectionLabel>
              <h2 className="section-heading text-3xl md:text-4xl font-bold leading-9 md:leading-10 pt-8 pb-2">
                Built to fit ambitious lives.
              </h2>
            </div>
            <p>
              Weekend-intensive format.
              <br />
              Ages 13–23.
            </p>
          </div>
          <div className="format-grid">
            {[
              { place: "Lagos", format: "Physical sessions", map: lagosMap },
              { place: "Abuja", format: "Physical sessions", map: abujaMap },
              { place: "Africa-wide", format: "Online track", map: africaMap },
            ].map(({ place, format, map }) => (
              <div key={place}>
                <img
                  className="format-map"
                  src={map}
                  alt={`Map of ${place === "Africa-wide" ? "Africa" : place}`}
                  width={72}
                  height={72}
                  loading="eager"
                />
                <h3>{place}</h3>
                <p>{format}</p>
              </div>
            ))}
          </div>
          <Link to="/programme" className="story-secondary">
            Explore the programme <ArrowRight size={18} />
          </Link>
          <SectionBridge href="#faq">Let’s clear up your questions before you begin.</SectionBridge>
        </div>
      </section>
      <section className="story-section home-faq" id="faq">
        <div className="story-container faq-grid">
          <div>
            <SectionLabel>A little clarity</SectionLabel>
            <h2 className="section-heading text-3xl md:text-4xl font-bold leading-9 md:leading-10 pt-8 pb-2">
              Before you take
              <br />
              the next step.
            </h2>
          </div>
          <div>
            {[
              [
                "Who is this for?",
                "Ambitious young Africans aged 13–23 who are curious, ready to grow and willing to build.",
              ],
              [
                "Where can I take part?",
                "Join physical sessions in Lagos or Abuja, or take part in the Africa-wide online track.",
              ],
              [
                "What will I work towards?",
                "Real projects, a portfolio and a growth map, with exposure to mentors and industry opportunities.",
              ],
              [
                "How do I join?",
                "Use “Join the Innovators” to register your interest. Explore the programme or read the brochure for more information.",
              ],
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="story-container">
          <SectionBridge href="#your-move">
            You have the answers. Now take your next step.
          </SectionBridge>
        </div>
      </section>
      <section className="story-navy final-story" id="your-move">
        <div className="story-container">
          <Sparkles size={30} aria-hidden="true" />
          <SectionLabel>Your move.</SectionLabel>
          <h2 className="section-heading text-3xl md:text-4xl font-bold leading-9 md:leading-10 pt-8 pb-2">
            Ready to build
            <br />
            what comes next?
          </h2>
          <p>
            Bring your curiosity, ambition and willingness to grow. We’ll help you turn it into
            something real.
          </p>
          <JoinButton />
          <SectionBridge href="/join">
            Your next chapter starts with joining the innovators.
          </SectionBridge>
        </div>
      </section>
    </div>
  );
}
