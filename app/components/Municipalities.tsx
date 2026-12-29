import Link from "next/link";
import { guides } from "../lib/services";
import { Reveal } from "./Reveal";

// Keep in row order with the four-column artwork in public.
const places = [
  "Oakville", "Burlington", "Milton", "Brampton",
  "Peterborough", "Mississauga", "Hamilton", "County of Brant",
  "Ajax", "Barrie", "Caledon", "Cambridge",
  "East Gwillimbury", "Guelph", "Halton Hills", "Ingersoll",
  "Innisfil", "Kingston", "Kitchener", "London",
  "Markham", "Newmarket", "Niagara Falls", "North Bay",
  "Orangeville", "Orillia", "Oshawa", "Pickering",
  "Richmond Hill", "Shelburne", "Thorold", "Vaughan",
  "Wainfleet", "Waterloo",
];

function Gallery({ start, end }: { start: number; end: number }) {
  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
      {places.slice(start, end).map((name, index) => {
        const i = start + index;
        return (
          <li key={name} className="overflow-hidden flex flex-col items-center justify-center gap-3 px-2 py-5 text-center md:py-7">
            <span
              aria-hidden="true"
              className="block aspect-[2/1] w-full max-w-[180px]"
              style={{
                backgroundImage: "url(/ontario-signage.webp)",
                backgroundSize: "400% 900%",
                backgroundPosition: `${((i % 4) * 100) / 3}% ${Math.floor(i / 4) * 12.5}%`,
              }}
            />
            <span className="font-display text-base leading-6 text-ink md:text-lg">{name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Municipalities() {
  return (
    <section aria-labelledby="service-areas" className="mx-auto max-w-[1600px] px-6 py-24 md:px-10 md:py-32">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.3em] text-clay">Where we work</p>
        <h2 id="service-areas" className="mt-4 mb-10 text-4xl leading-tight text-ink md:text-5xl">
          Municipalities we serve
        </h2>
      </Reveal>
      <Gallery start={0} end={8} />
      <details className="group mt-6 text-center">
        <summary className="mx-auto mb-6 w-fit cursor-pointer list-none rounded border border-umber/40 px-5 py-3 font-medium text-ink hover:bg-cream-deep [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Show all {places.length} municipalities +</span>
          <span className="hidden group-open:inline">Show fewer municipalities −</span>
        </summary>
        <Gallery start={8} end={places.length} />
      </details>
      <p className="mt-8 text-center text-ink">We serve these communities and many more across Ontario.</p>
      <p className="mt-2 text-center text-sm text-umber">Logos identify service areas and do not imply municipal endorsement.</p>
      <nav aria-label="Local project guides" className="mt-14 border-y border-umber/20 py-7">
        <h3 className="text-2xl md:text-3xl">Local project guides</h3>
        <ul className="mt-5 grid gap-5 md:grid-cols-3">
          {guides.map(({ slug, name, topic }) => (
            <li key={slug}>
              <Link href={`/areas/${slug}`} className="group block py-2">
                <span className="text-sm text-umber">{name}</span>
                <span className="mt-1 block font-display text-xl group-hover:underline">{topic} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
