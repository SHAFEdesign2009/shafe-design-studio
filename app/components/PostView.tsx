import Image from "next/image";
import Link from "next/link";
import type { Block, Post } from "../lib/posts";
import { Reveal } from "./Reveal";

// Duplicated from lib/posts.ts rather than imported: that module pulls in
// node:fs, which can't ship in the client bundle the admin preview runs in.
const WPM = 200;
function readingTime(post: Post): number {
  const words = post.body.reduce((n, b) => {
    if (b.kind === "p" || b.kind === "h2" || b.kind === "quote") {
      return n + b.text.trim().split(/\s+/).filter(Boolean).length;
    }
    return n;
  }, 0);
  return Math.max(1, Math.round(words / WPM));
}

const dateFmt = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const imgClass =
  "object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]";
const imgStyle = { filter: "sepia(0.3) saturate(1.05) brightness(0.94)" };

function Caption({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <figcaption className="mt-3 text-xs uppercase tracking-[0.18em] text-umber/70">
      {text}
    </figcaption>
  );
}

// A block can still be mid-edit (no photo uploaded yet) when this renders in
// the admin preview — production data from getPosts() never hits this path.
function Photo({ src, alt }: { src: string; alt: string }) {
  if (!src) {
    return (
      <div className="grid h-full w-full place-items-center text-xs uppercase tracking-[0.18em] text-cream/40">
        No photo yet
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes="100vw" className={imgClass} style={imgStyle} />;
}

type FigureBlock = Extract<Block, { kind: "full" | "duo" | "offset" }>;

// Each figure block gets a visually distinct layout so the story never reads as
// one image size repeating down the page.
function Figure({ block }: { block: FigureBlock }) {
  if (block.kind === "full") {
    return (
      <Reveal className="my-14 md:my-20">
        <figure>
          <div className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-espresso">
            <Photo src={block.src} alt={block.alt} />
          </div>
          <Caption text={block.caption} />
        </figure>
      </Reveal>
    );
  }

  if (block.kind === "duo") {
    return (
      <Reveal className="my-14 md:my-20">
        <figure>
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {block.images.map((im, i) => (
              <div key={i} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-espresso">
                <Photo src={im.src} alt={im.alt} />
              </div>
            ))}
          </div>
          <Caption text={block.caption} />
        </figure>
      </Reveal>
    );
  }

  // offset — a wide tile pushed to one side, breaking the column rhythm.
  return (
    <Reveal from={block.side === "right" ? "left" : "right"} className="my-14 md:my-20">
      <figure className={`flex ${block.side === "right" ? "justify-end" : "justify-start"}`}>
        <div className="w-full md:w-[82%]">
          <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-espresso">
            <Photo src={block.src} alt={block.alt} />
          </div>
          <Caption text={block.caption} />
        </div>
      </figure>
    </Reveal>
  );
}

type ProseBlock = Extract<Block, { kind: "p" | "h2" | "quote" }>;

function Prose({ block }: { block: ProseBlock }) {
  if (block.kind === "h2") {
    return (
      <Reveal className="mx-auto mt-16 max-w-[42rem] md:mt-20">
        <h2 className="font-display text-2xl leading-tight text-ink md:text-3xl">
          {block.text}
        </h2>
      </Reveal>
    );
  }
  if (block.kind === "quote") {
    return (
      <Reveal className="mx-auto my-14 max-w-[46rem] md:my-20">
        <blockquote className="border-l-2 border-terracotta pl-6 font-display text-2xl leading-snug text-clay md:pl-8 md:text-3xl">
          “{block.text}”
          {block.by && (
            <cite className="mt-4 block text-sm not-italic uppercase tracking-[0.2em] text-umber">
              — {block.by}
            </cite>
          )}
        </blockquote>
      </Reveal>
    );
  }
  // paragraph
  return (
    <Reveal className="mx-auto mt-6 max-w-[42rem]">
      <p className="text-lg leading-[1.75] text-umber/90">{block.text}</p>
    </Reveal>
  );
}

// The rendered look of a post — shared by the public /blog/[slug] page and the
// admin editor's live preview, so "what you see" while editing is never a
// second opinion that can drift from what actually publishes.
const related: Record<string, [string, string]> = {
  "what-to-budget-for-permit-drawings-and-approvals-before-construction-starts": ["development-feasibility", "Review the scope of your project"],
  "custom-home-vs-major-renovation-how-to-actually-decide-between-the-two": ["custom-homes", "Explore custom home design"],
  "what-an-architect-does-that-a-designer-doesn-t-and-when-you-actually-need-which": ["custom-homes", "Plan a custom home with our studio"],
  "minor-variance-vs-rezoning-which-one-does-your-project-actually-need": ["development-feasibility", "Explore site planning and feasibility"],
  "renovation-vs-addition-which-permit-path-applies-and-why-it-changes-your-budget": ["home-additions", "Plan a home addition"],
  "the-case-for-building-on-not-moving-on": ["home-additions", "Explore home additions"],
  "making-one-property-work-harder": ["basement-apartments", "Explore basement apartment design"],
};

export function PostView({
  post,
  backHref,
  next,
}: {
  post: Post;
  backHref?: string;
  next?: { slug: string; title: string };
}) {
  return (
    <div className="grain min-h-screen bg-cream">
      <main className="overflow-x-clip [overflow-wrap:anywhere] pb-24 pt-28 md:pt-32">
        {/* Header */}
        <header className="mx-auto max-w-[46rem] px-5">
          <Reveal>
            {backHref && (
              <Link
                href={backHref}
                className="text-xs uppercase tracking-[0.2em] text-umber transition-colors hover:text-terracotta"
              >
                ← Blog
              </Link>
            )}
            <p className="mt-8 text-[0.7rem] uppercase tracking-[0.3em] text-clay">
              {post.category || "Uncategorized"} · {readingTime(post)} min read ·{" "}
              {dateFmt.format(post.date ? new Date(post.date) : new Date())}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] text-ink md:text-6xl">
              {post.title || "Untitled post"}
            </h1>
            {post.dek && (
              <p className="mt-6 text-lg leading-relaxed text-umber/80 md:text-xl">
                {post.dek}
              </p>
            )}
          </Reveal>
        </header>

        {/* Cover */}
        <Reveal className="mx-auto mt-12 max-w-[1400px] px-4 md:mt-16 md:px-8">
          <div className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-espresso">
            <Photo src={post.cover} alt={post.coverAlt} />
          </div>
        </Reveal>

        {/* Body */}
        <article className="px-5">
          {post.body.map((block, i) => {
            const key = `${block.kind}-${i}`;
            if (block.kind === "full" || block.kind === "duo" || block.kind === "offset") {
              // figures break out of the reading column
              return (
                <div key={key} className="mx-auto max-w-[1200px]">
                  <Figure block={block} />
                </div>
              );
            }
            return <Prose key={key} block={block} />;
          })}
          {related[post.slug] && (
            <aside className="mx-auto mt-12 max-w-[46rem] rounded-xl bg-cream-deep p-6">
              <p className="text-xs uppercase tracking-widest text-clay">Work with SHAFE</p>
              <Link className="mt-3 block text-2xl underline underline-offset-4" href={`/services/${related[post.slug][0]}`}>
                {related[post.slug][1]} →
              </Link>
              <Link className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold" href="/book">Request a free consultation →</Link>
            </aside>
          )}
        </article>

        {/* Next */}
        {next && (
          <div className="mx-auto mt-12 max-w-[46rem] px-5">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center border-t border-umber/15 pt-8">
              <span className="text-xs uppercase tracking-[0.2em] text-umber">Next read</span>
              <Link
                href={`/blog/${next.slug}`}
                className="group text-left sm:text-right text-2xl text-ink transition-colors hover:text-umber md:text-3xl"
              >
                {next.title}
                <span className="ml-3 inline-block transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
