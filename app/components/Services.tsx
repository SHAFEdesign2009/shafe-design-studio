import Image from "next/image";
import Link from "next/link";
import { categories, services } from "../lib/services";
import { getProject } from "../lib/portfolio";

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="mx-auto max-w-[1600px] scroll-mt-24 px-6 pt-24 md:px-10 md:pt-32">
      <div className="grid items-end gap-6 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-clay">From concept to construction</p>
          <h2 id="services-title" className="mt-4 text-5xl md:text-7xl">Our Services</h2>
        </div>
        <p className="max-w-[60ch] text-lg leading-relaxed text-umber">Based in Oakville, SHAFE Design Studio works with homeowners, investors, developers and business owners across Ontario. We help you assess a property, plan the design, prepare permit drawings and coordinate construction.</p>
      </div>
      <div className="mt-14 grid items-start gap-x-10 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category, index) => {
          const project = getProject(category.project);
          const heading = 'heading-' + category.slug;
          return (
            <section key={category.slug} id={'services-' + category.slug} aria-labelledby={heading} className="min-w-0 scroll-mt-24">
              {project && (
                <Link href={'/projects/' + project.slug} className="relative block aspect-[16/9] overflow-hidden rounded-xl bg-cream-deep">
                  <Image src={project.cover} alt={'View project — ' + project.title} fill sizes="(min-width: 1280px) 32vw, (min-width: 768px) 48vw, 100vw" className="object-cover transition-transform duration-500 motion-safe:hover:scale-105" />
                </Link>
              )}
              <div className="mt-6 flex items-baseline gap-4">
                <span aria-hidden="true" className="text-sm text-clay">0{index + 1}</span>
                <h3 id={heading} className="text-balance text-3xl leading-tight">{category.name}</h3>
              </div>
              <p className="mt-4 mb-6 leading-relaxed text-umber">{category.summary}</p>
              <div className="border-t border-umber/25">
                {services.filter(s => s.group === index).map(s => (
                  <details key={s.slug} className="group border-b border-umber/25">
                    <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 py-4 leading-snug hover:text-clay [&::-webkit-details-marker]:hidden">
                      {s.name}<span aria-hidden="true" className="shrink-0 text-xl text-clay group-open:rotate-45">+</span>
                    </summary>
                    <p className="leading-relaxed text-umber">{s.description}</p>
                    <Link prefetch={false} href={'/services/' + s.slug} className="my-2 inline-block py-4 text-clay underline underline-offset-4">Explore this service<span className="sr-only"> — {s.name}</span> ↗</Link>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <div className="mt-20 grid gap-8 border-t border-umber/25 pt-12 md:grid-cols-2">
        <h2 className="max-w-[17ch] text-balance text-4xl md:text-5xl">Why Choose SHAFE Design Studio?</h2>
        <div className="max-w-[60ch] space-y-5 leading-relaxed text-umber">
          <p>With 25+ years of experience and work across 35+ municipalities, we bring local knowledge to your first design conversation. We start with your priorities, budget and property, then compare options before you commit to detailed drawings.</p>
          <p>We prepare permit drawings within our BCIN qualifications, coordinate specialist consultants and help you respond to municipal comments. When construction begins, we can stay involved to support your project team.</p>
          <Link href="/book" className="inline-flex min-h-[48px] items-center rounded-lg bg-ink px-6 py-3 text-cream hover:bg-umber">Book a Consultation</Link>
        </div>
      </div>
    </section>
  );
}
