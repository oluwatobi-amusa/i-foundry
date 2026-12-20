const DEFAULT_SITE_URL = "https://i-foundry-g4iu.vercel.app";

export const SITE_URL = (import.meta.env["VITE_SITE_URL"] || DEFAULT_SITE_URL).replace(/\/$/, "");
export const SITE_NAME = "Innovators Foundry";
export const DEFAULT_OG_IMAGE = "/og-image.png";
export const THEME_COLOR = "#fe890d";
export const LOGO_PATH = "/innovators-foundry-logo.png";

type PageMeta = {
  title: string;
  description: string;
  robots: string;
  socialTitle?: string;
  socialDescription?: string;
};

export const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "Innovators Foundry — Build what comes next",
    description:
      "A 14-week immersive programme for ambitious young Africans in Lagos, Abuja and online. Turn curiosity into skills, ideas into products and potential into proof.",
    socialDescription: "Stop waiting. Start building. Discover the Innovators Foundry journey.",
    robots: "index, follow",
  },
  "/programme": {
    title: "The Programme — Innovators Foundry",
    description:
      "Explore the 14-week Discovery and Catalyst journey, from self-discovery and idea validation to product launch. Hybrid in Lagos and Abuja, or fully online.",
    socialDescription:
      "A structured journey from raw potential to market-ready products and founders.",
    robots: "index, follow",
  },
  "/brochure": {
    title: "Programme Brochure 2026 — Innovators Foundry",
    description:
      "Read the Innovators Foundry 2026 brochure: purpose, two-tier structure, outcomes, eligibility and ways to participate in Lagos, Abuja or online.",
    socialDescription: "Everything you need to know about the Innovators Foundry experience.",
    robots: "index, follow",
  },
  "/become-a-mentor": {
    title: "Become a Mentor or Partner — Innovators Foundry",
    description:
      "Coach young innovators, share your expertise and partner with Innovators Foundry to shape Nigeria's entrepreneurial future.",
    socialTitle: "Become a Mentor or Partner — Innovators Foundry",
    socialDescription:
      "Mentor rising innovators, bring real challenges into the Foundry and help build Africa's next wave of founders.",
    robots: "index, follow",
  },
  "/join": {
    title: "Create an Account — Innovators Foundry",
    description: "Create an account and begin your Innovators Foundry application.",
    socialDescription:
      "Create an account and take the first step toward building something that matters.",
    robots: "noindex, follow",
  },
  "/sign-in": {
    title: "Sign In — Innovators Foundry",
    description: "Sign in to your Innovators Foundry account.",
    robots: "noindex, follow",
  },
  "/become-a-mentor-registration": {
    title: "Mentor Application — Innovators Foundry",
    description: "Apply to mentor or partner with Innovators Foundry.",
    robots: "noindex, follow",
  },
};

export function seoHead(path: string) {
  const page = PAGE_META[path] ?? {
    title: "Page not found — Innovators Foundry",
    description: "The page you're looking for doesn't exist or has been moved.",
    robots: "noindex",
  };
  const canonical = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  const title = page.socialTitle ?? page.title;
  const description = page.socialDescription ?? page.description;
  const image = `${SITE_URL}${DEFAULT_OG_IMAGE}`;

  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { name: "robots", content: page.robots },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_NG" },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Innovators Foundry: Build what comes next" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: "Innovators Foundry: Build what comes next" },
    ],
    links: [{ rel: "canonical", href: canonical }],
    ...(path === "/"
      ? {
          scripts: [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "EducationalOrganization",
                name: SITE_NAME,
                url: SITE_URL,
                logo: `${SITE_URL}${LOGO_PATH}`,
                description:
                  "The growth partner for Africa's next wave of innovators, entrepreneurs and founders.",
                areaServed: ["Lagos", "Abuja", "Online across Africa"],
              }),
            },
          ],
        }
      : {}),
  };
}
