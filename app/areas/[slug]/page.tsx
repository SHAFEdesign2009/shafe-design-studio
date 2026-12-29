import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject } from "../../lib/portfolio";
import { guides, haltonWork, services } from "../../lib/services";
import { breadcrumbJsonLd, SITE_NAME } from "../../lib/site";

type Props = { params: Promise<{ slug: string }> };
const pages = {
  hamilton: {
    title: "Hamilton basement entrance design",
    heading: "Where could a basement entrance fit in Hamilton?",
    description: "Compare a side entrance with a rear walkout for a Hamilton basement apartment. See what to photograph before discussing permit drawings with SHAFE.",
    intro: "Start at the sidewalk. Imagine carrying groceries to the new door in winter. Where would you walk, turn and put the bags down to unlock it?",
    options: [
      ["A side entrance", "Trace the route between the house and the fence. Photograph the narrowest point, including any gas meter, window well or air conditioner. A stair that fits on a floor plan can still block the path to the backyard."],
      ["A rear walkout", "Look at how the ground slopes from the driveway to the back wall. A lower yard may shorten the stair. On a level lot, sketch where the stair, landing and drainage would go in relation to the deck."],
      ["Inside the basement", "Mark the bottom of each possible stair on the same plan. Check what a visitor would reach first. A short hall can keep the entrance clear of a bedroom, but it takes space from the living area."],
    ],
    source: ["Hamilton’s interactive zoning map", "https://www.hamilton.ca/build-invest-grow/planning-development/zoning/interactive-zoning-mapping"],
    preparation: "Have the Hamilton address, side and rear photos, and a rough basement sketch handy. If you have a survey, mark the existing doors and the route you prefer.",
    services: ["basement-apartments", "development-feasibility"],
  },
  halton: {
    title: "Halton building design and permit drawings",
    heading: "Three design decisions in Halton",
    description: "Explore a Milton addition, a Burlington development and an Oakville custom home through SHAFE’s exterior renderings and design notes.",
    intro: "A courtyard, a driveway and a garden each shape a building in a different way. Explore the renderings below, then choose the question closest to your own project.",
    options: [],
    source: ["Halton Region’s servicing and permit information", "https://www.halton.ca/the-region/permits"],
    preparation: "Tell us whether the property is in Oakville, Burlington, Milton or Halton Hills. Bring an existing plan or lot sketch and identify one feature you want to keep.",
    services: ["home-additions", "development-feasibility", "custom-homes"],
  },
  "county-of-brant": {
    title: "Additional residential units in the County of Brant",
    heading: "A suite inside the house or a separate home in the yard?",
    description: "Compare attached and detached additional residential units in the County of Brant. Prepare a site sketch and servicing information for a first design call.",
    intro: "For a County of Brant property, start with two facts. Where would the second household live, and how does the property get water and handle wastewater?",
    options: [
      ["A suite within the house", "Sketch the entrance, stairs and existing plumbing. If a family member will use the suite, trace the daily route between the two homes and decide where you want a shared door or more privacy."],
      ["A detached unit", "On a survey, outline the house, driveway, outbuildings and mature trees. Now trace a path to the proposed front door. Check how it would work when a car is parked and where you would put snow."],
      ["Water and wastewater", "Note whether you have municipal connections, a well or a septic system. For private systems, locate the well and septic bed on the sketch if you know where they are. Flag uncertain locations for review before choosing a footprint."],
    ],
    source: ["County of Brant’s additional residential unit guide", "https://www.brant.ca/ARU"],
    preparation: "Start with the property address and confirm whether it is in the County of Brant or the City of Brantford. Bring a survey and any servicing records you already have. Tell us which option you want to explore.",
    services: ["development-feasibility", "basement-apartments"],
  },
};

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

async function resolveGuide({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide || !Object.hasOwn(pages, slug)) notFound();
  return { ...guide, ...pages[slug as keyof typeof pages], path: `/areas/${slug}` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description, path } = await resolveGuide(props);
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", siteName: SITE_NAME, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

const link = "inline-block py-3 underline underline-offset-4 hover:text-clay";
const label = "text-xs uppercase tracking-[0.2em] text-clay";

export default async function GuidePage(props: Props) {
  const g = await resolveGuide(props);
  const schema = breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: g.name, path: g.path }]);
  return (
    <main className="grain min-h-screen bg-cream px-6 pb-28 pt-32 text-ink [overflow-wrap:anywhere] md:px-12 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-6xl">
        <header className="border-b border-umber/25 pb-10 md:pb-14">
          <Link className={label + " inline-block py-3"} href="/#service-areas">← Ontario · {g.name}</Link>
          <h1 className="mt-4 max-w-[24ch] text-4xl leading-tight md:text-6xl">{g.heading}</h1>
          <p className="mt-7 max-w-[60ch] text-lg leading-relaxed text-umber md:text-xl">{g.intro}</p>
          <Link className={link + " mt-4"} href="/book">Request a free consultation →</Link>
        </header>
        {g.slug === "halton" ? haltonWork.map((work, i) => {
          const project = getProject(work.slug);
          if (!project) return null;
          return (
            <section key={work.slug} className="grid items-center gap-7 border-b border-umber/25 py-12 md:grid-cols-2 md:gap-12">
              <Link href={`/projects/${work.slug}`} className={i === 1 ? "md:order-last" : ""}>
                <Image src={project.cover} width={960} height={540} sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 94vw" alt={work.alt} className="h-auto w-full rounded-lg" />
              </Link>
              <div>
                <p className={label}>{work.title}</p>
                <h2 className="mt-4 text-3xl md:text-4xl">{work.goal}</h2>
                <p className="mt-5 leading-relaxed text-umber">{work.overview}</p>
                <p className="mt-4 leading-relaxed">{work.question}</p>
                <Link className={link + " mt-2"} href={`/projects/${work.slug}`}>View the {work.title} →</Link>
              </div>
            </section>
          );
        }) : (
          <div className="grid gap-9 border-b border-umber/25 py-12 md:grid-cols-3">
            {g.options.map(([heading, body], i) => (
              <section key={heading}>
                <p className={label}>0{i + 1}</p>
                <h2 className="mt-4 text-3xl">{heading}</h2>
                <p className="mt-4 leading-relaxed text-umber">{body}</p>
              </section>
            ))}
          </div>
        )}
        <div className="my-10 grid gap-10 md:grid-cols-2 md:gap-16">
          <section>
            <h2 className="text-3xl">Before your first call</h2>
            <p className="mt-4 leading-relaxed">{g.preparation}</p>
            <Link href="/book" className="mt-6 inline-block rounded-lg bg-ink px-5 py-4 text-cream hover:bg-umber">Request a callback or choose a time →</Link>
          </section>
          <section>
            <h2 className="text-3xl">Design services</h2>
            <ul className="mt-2">
              {g.services.map((slug) => <li key={slug}><Link className={link} href={`/services/${slug}`}>{services.find((s) => s.slug === slug)?.name} →</Link></li>)}
            </ul>
            <a className={link + " text-umber"} href={g.source[1]}>{g.source[0]} ↗</a>
          </section>
        </div>
        <nav aria-label="Other local project guides" className="flex flex-wrap gap-x-8 border-t border-umber/25 pt-5">
          {guides.filter((a) => a.slug !== g.slug).map((a) => <Link key={a.slug} className={link} href={`/areas/${a.slug}`}>{a.name} guide →</Link>)}
        </nav>
      </article>
    </main>
  );
}
