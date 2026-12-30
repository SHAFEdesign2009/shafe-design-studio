import Image from "next/image";
import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { OfficeStory } from "./OfficeStory";
import { SITE_NAME } from "../lib/site";

const officeTitle = "Office & Team | SHAFE Design Studio";
const officeDescription =
  "Meet Salman Ellahi, Armash Ellahi and Vedasruthi Venkatraman at SHAFE Design Studio in Oakville. We provide building design and permit drawings across Ontario.";

export const metadata: Metadata = {
  title: { absolute: officeTitle },
  description: officeDescription,
  alternates: { canonical: "/office" },
  openGraph: {
    type: "website",
    url: "/office",
    siteName: SITE_NAME,
    title: officeTitle,
    description: officeDescription,
    locale: "en_CA",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: officeTitle,
    description: officeDescription,
    images: ["/opengraph-image"],
  },
};

const IMG_RE = /\.(jpe?g|png|webp|avif)$/i;

function officeImages() {
  const dir = path.join(process.cwd(), "public", "images", "office");
  return fs
    .readdirSync(dir)
    .filter((f) => IMG_RE.test(f))
    .sort()
    .map((f) => `/images/office/${encodeURIComponent(f)}`);
}

const team = [
  {
    name: "Salman Ellahi",
    role: "Founder & Creative Principal",
    credentials: "B.Arch. · Ontario Registered Building Designer · BCIN 105262",
    bio: [
      "Salman leads design and technical review at SHAFE. He brings more than 24 years of experience in building design, construction management and municipal approvals in Canada and internationally.",
      "His earlier work includes managing renovations at Hilton Toronto and coordinating design for the Park Hyatt in Jeddah. With Turner Construction, he contributed to the planning and design of the Esmeralda district at King Abdullah Economic City in Saudi Arabia.",
      "Salman also serves on the Town of Milton’s Committee of Adjustment and Consent for the 2023–2027 term.",
    ],
  },
  {
    name: "Armash Ellahi",
    role: "Project Coordinator",
    credentials: "",
    bio: [
      "Armash coordinates schedules, project documents and communication between clients, consultants and the design team. He tracks applications and follows up on outstanding items as a project moves through municipal review.",
      "When a drawing changes or a consultant needs information, Armash keeps everyone working from the same documents and lets clients know what happens next.",
    ],
  },
  {
    name: "Vedasruthi Venkatraman",
    role: "Senior Design Technologist & BIM Specialist",
    credentials: "B.Arch. · BIM Certified · Registered Architect in India",
    bio: [
      "Vedasruthi, known as Veda, brings eight years of residential and commercial design experience. She earned her Bachelor of Architecture at Anna University in India and worked at Bodhi Kruthak Architects in Chennai, following projects from early concepts through construction and handover.",
      "At SHAFE, Veda develops permit drawings, construction details and building information models. She uses Revit, AutoCAD, SketchUp, Lumion and Twinmotion to help clients see how spaces, materials and finishes will come together before construction begins.",
    ],
  },
];

export default function OfficePage() {
  return (
    <div className="grain min-h-screen bg-cream">
      <div className="relative z-10 bg-cream text-ink">
        <div className="mx-auto max-w-[1440px] px-6 pb-16 pt-[96px] md:px-12 md:pt-[124px] lg:px-20">
          <section id="who-we-are" aria-labelledby="studio-title" className="grid items-center gap-9 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-umber">SHAFE Design Studio Inc.</p>
              <h2 id="studio-title" className="mt-4 text-5xl leading-tight md:text-7xl">Who We Are</h2>
              <p className="mt-5 max-w-[38ch] text-xl leading-snug text-umber md:text-2xl">Based in Oakville, we design homes, commercial spaces and institutional buildings across Ontario.</p>
              <div className="mt-6 max-w-[62ch] space-y-4 text-base leading-relaxed md:text-lg">
                <p>We start by asking how you use your space and what you want to change. For a family planning an addition, that might mean finding room for another generation. For a clinic, it might mean making the path from reception to a treatment room more private.</p>
                <p>We study the site, zoning and budget before developing design options. From the first sketch to permit drawings and construction, we work with you, your engineers, contractors and municipal reviewers to carry those decisions through.</p>
              </div>
              <a href="#meet-our-team" className="mt-5 inline-flex min-h-11 items-center gap-3 text-umber underline underline-offset-4">Meet Our Team <span aria-hidden="true">↓</span></a>
            </div>
            <Image src="/images/office/_L9A1360.jpg" alt="Glass-walled meeting room and workspaces at SHAFE’s Oakville studio" width={2400} height={1600} priority sizes="(min-width: 1024px) 48vw, 100vw" className="block h-auto w-full rounded-xl" />
          </section>
          <section id="meet-our-team" aria-labelledby="team-title" className="mt-16 scroll-mt-8 border-t border-umber/30 pt-10 md:mt-24">
            <h2 id="team-title" className="text-4xl leading-tight md:text-6xl">Meet Our Team</h2>
            {team.map((person) => (
              <article key={person.name} className="grid gap-5 border-b border-umber/25 py-10 md:grid-cols-[2fr_3fr] md:gap-12 md:py-14">
                <div className="min-w-0">
                  <h3 className="text-2xl leading-tight [overflow-wrap:anywhere] lg:text-4xl">{person.name}</h3>
                  <p className="mt-2 text-lg leading-snug text-umber">{person.role}</p>
                  {person.credentials && <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-clay">{person.credentials}</p>}
                </div>
                <div className="max-w-[65ch] space-y-4 text-base leading-relaxed md:text-lg">
                  {person.bio.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </section>
          <div className="mx-auto max-w-3xl py-14 text-center md:py-20">
            <p className="text-xs uppercase tracking-[0.22em] text-umber">Our Design Philosophy</p>
            <p className="mt-5 text-2xl leading-snug md:text-4xl">We believe good design begins with listening, develops through collaboration and succeeds through careful execution.</p>
          </div>
        </div>
      </div>
      <OfficeStory images={officeImages()} />
    </div>
  );
}
