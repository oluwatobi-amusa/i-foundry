import { Link, createFileRoute } from "@tanstack/react-router";
import { HeroImage } from "@/components/hero-image";
import { ExposureVideo } from "@/components/exposure-video";
import { HeadingParticleReveals } from "@/components/heading-particle-reveals";
import { LoopingFields } from "@/components/looping-fields";
import { OutcomesScroll } from "@/components/outcomes-scroll";
import { SectionScroller } from "@/components/section-scroller";
import { BuildAccordion } from "@/components/build-accordion";
import { IdentityShowcase } from "@/components/identity-showcase";
import { FinalOutline } from "@/components/final-outline";
import { HeroTexture } from "@/components/hero-texture";
import restlessMinds from "@/assets/restless_minds.svg";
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
import brandPattern from "@/assets/Brand Pattern.svg";
import { Button } from "@/components/ui/button";
import realProduct from "@/assets/real product.jpg";
import portfolio from "@/assets/portfolio.jpg";
import growthMap from "@/assets/growth map.jpg";
import opportunities from "@/assets/opportunities.jpg";
import problemImage from "@/assets/Problem.jpeg";
import ideaImage from "@/assets/Idea.jpeg";
import prototypeImage from "@/assets/Prototype.jpeg";
import productImage from "@/assets/Product.jpeg";
import launchImage from "@/assets/Launch.jpeg";
import {
  ImagePlaceholder,
  JoinButton,
  JourneySection,
} from "@/components/home-story";
import { seoHead } from "@/seo.config";

export const Route = createFileRoute("/")({
  head: () => seoHead("/"),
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
const identities: [title: string, copy: string][] = [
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
      <HeadingParticleReveals />
      <section id="hero" className="hero-story video-hero" aria-labelledby="hero-title">
        <HeroImage />
        <SectionScroller label="Home hero section">
          <div className="story-container hero-content">
            <div className="hero-copy">
              <p
                id="hero-title"
                className="section-heading text-[45px] md:text-[35px] leading-[1.2] font-bold capitalize"
              >
                Build what comes <span>next.</span>
              </p>
              <p className="text-sm">
                A 14-week immersive incubation programme for ambitious young Africans (Ages 13-23). <br />Get ready to turn curiosity into
                skills, ideas into products, and potential into proof.
              </p>
              <div className="story-actions">
                <JoinButton />
                <Button
                  asChild
                  className="[--btn-bg:rgb(10_23_40/40%)] [--btn-border:#f2efe8] [--btn-fg:#f2efe8]"
                >
                  <Link to="/programme">Explore the programme</Link>
                </Button>
              </div>
            </div>
          </div>
        </SectionScroller>
      </section>
      <section id="mindset" className="story-paper story-section">
        <SectionScroller label="Not another classroom section">
          <div className="story-container mindset-grid">
            <ImagePlaceholder
              label="A space for restless minds"
              variant="mindset"
              src={restlessMinds}
              alt="A young explorer in an astronaut helmet surrounded by glowing lights"
            />
            <div>
              <p
                id="mindset-title"
                className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize"
              >
                You were not built to <br /> <span>sit still.</span>
              </p>
              <p className="text-sm">
                {" "}
                You have big dreams. Ambitions. Potentials. You can almost picture the person you want to become. But do you have the skills, experience, connections and actual game plan to get there?
<br /> <br />
 Ambition is a great starting point. It takes more to turn it into reality.
              </p>
            </div>
          </div>
        </SectionScroller>
      </section>
      <JourneySection />
      <section className="story-paper story-section future-section" id="future">
        <SectionScroller label="Follow your curiosity section">
          <div className="story-container">
            <div className="future-header">
              <div className="future-intro">
                <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                  Explore what’s shaping the future.
                </p>
                <p className="text-sm">
                  Find the problems that move you. Discover the possibilities ahead.
                </p>
              </div>
            </div>
            <LoopingFields>
              {fields.map((field, i) => (
                <article className={`future-field field-${i}`} key={field.label}>
                  <ImagePlaceholder label={field.label} variant={`field-${i}`} src={field.image} />
                  <div>
                    <span className="text-xs font-bold">0{i + 1}</span>
                    <p className="text-white text-sm">{field.label}</p>
                  </div>
                </article>
              ))}
            </LoopingFields>
          </div>
        </SectionScroller>
      </section>
      <section className="story-navy story-section" id="build">
        <SectionScroller label="From idea to reality section">
          <div className="build-layout">
            <div className="build-copy">
              <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                Don’t just learn it. <br />
                <span>Build it.</span>
              </p>
              <p className="text-sm">
                Research a problem. Test an idea. Create a solution. Put it in front of real people.
              </p>
              <p className="build-footnote">
                Something you made. <br className="md:hidden" />
                Something that matters.
              </p>
            </div>
            <BuildAccordion
              steps={[
                { step: "Problem", description: "Research a problem.", image: problemImage },
                { step: "Idea", description: "Test an idea.", image: ideaImage },
                { step: "Prototype", description: "Create a solution.", image: prototypeImage },
                { step: "Product", description: "Make it real.", image: productImage },
                {
                  step: "Launch",
                  description: "Put it in front of real people.",
                  image: launchImage,
                },
              ]}
            />
          </div>
        </SectionScroller>
      </section>
      <section className="story-section transformation-section" id="transformation">
        <SectionScroller label="More than a new skill section">
          <IdentityShowcase
            identities={identities}
            header={
              <>
                <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                  Watch who you become.
                </p>
              </>
            }
          />
        </SectionScroller>
      </section>
      <section className="story-section outcomes-section" id="outcomes">
        <SectionScroller label="Potential with proof section">
          <OutcomesScroll
            label="Leave with more than knowledge"
            cards={outcomes.map(({ title, copy, image }) => ({
              title,
              description: copy,
              image,
              alt: title,
              accent: "#fe890d",
            }))}
            header={
              <div>
                <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                  Leave with more than knowledge.
                </p>
              </div>
            }
          />
        </SectionScroller>
      </section>
      <section className="story-section exposure-section" id="exposure">
        <SectionScroller label="Real people and real problems section">
          <div className="story-container">
            <ExposureVideo />
            <div className="exposure-header">
              <div className="grid gap-2">
                <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                  The world becomes your classroom.
                </p>
                <p className="text-sm">
                  {" "}
                  Meet the people building Africa’s future — inside startups, research labs,
                  manufacturing facilities and innovation hubs.
                </p>
              </div>
            </div>
          </div>
        </SectionScroller>
      </section>
      <section className="story-paper story-section format-section" id="programme">
        <SectionScroller label="Programme format section">
          <div className="format-split">
            <div className="format-copy">
              <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                Built to fit ambitious lives.
              </p>
              <p className="text-sm">Eligibility: Ages 13–23.</p>
              <Button asChild className="mt-6">
                <Link to="/programme">Explore the programme</Link>
              </Button>
            </div>
            <div className="format-visual" style={{ backgroundImage: `url("${brandPattern}")` }}>
              <ul className="format-card backdrop-blur-lg backdrop-saturate-[1.2]">
                {[
                  { place: "Lagos", format: "Physical sessions", map: lagosMap },
                  { place: "Abuja", format: "Physical sessions", map: abujaMap },
                  { place: "Africa-wide", format: "Online track", map: africaMap },
                ].map(({ place, format, map }) => (
                  <li key={place}>
                    <img
                      src={map}
                      alt={`Map of ${place === "Africa-wide" ? "Africa" : place}`}
                      width={80}
                      height={72}
                      loading="eager"
                    />
                    <div>
                      <h3>{place}</h3>
                      <p>{format}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionScroller>
      </section>
      <section className="story-section home-faq" id="faq">
        <SectionScroller label="Frequently asked questions">
          <div className="story-container faq-grid">
            <div>
              <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                Before you take the next step.
              </p>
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
        </SectionScroller>
      </section>
      <section className="story-navy final-story" id="your-move">
        <HeroTexture />
        <SectionScroller label="Your move section">
          <div className="story-container final-stage">
            <div>
              <p className="section-heading text-[30px] md:text-[40px] font-medium leading-12 capitalize">
                Ready to build
                <span className="sr-only"> what comes next?</span>
                {/* Dashed orange outline between dotted guide lines (top of tallest letter + bottom of lowest). */}
                <FinalOutline text="what comes next?" />
              </p>
            </div>
            <div className="final-actions">
              <p className="text-sm">
                Bring your curiosity, ambition and willingness to grow.
                <br className="hidden md:block" /> We’ll help you turn it into something real.
              </p>
              <JoinButton />
            </div>
          </div>
        </SectionScroller>
      </section>
    </div>
  );
}
