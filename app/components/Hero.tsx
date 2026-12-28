"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../lib/portfolio";
import { LoadingCurtain } from "./LoadingCurtain";

const DURATION = 5500;
const control = "grid size-[44px] place-items-center rounded-full text-xl transition-colors hover:bg-cream/15 focus-visible:outline-2";

declare global {
  interface Window {
    __heroLoaded?: boolean;
  }
}

// Marks the curtain as already shown, so LoadingCurtain skips it on any
// later mount within this session (client-side nav back to "/").
function signalHeroLoaded() {
  window.__heroLoaded = true;
}

// Show each project once before returning to its additional views.
function buildSlides(projects: Project[]) {
  return projects
    .flatMap((project) => project.images.map((src, view) => ({ project, src, view })))
    .sort((a, b) => a.view - b.view);
}

export function Hero({ projects }: { projects: Project[] }) {
  const slides = useMemo(() => buildSlides(projects), [projects]);
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [i, setI] = useState(0);
  const [imageReady, setImageReady] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || slides.length < 2) return;
    const t = setTimeout(() => setI((i + 1) % slides.length), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, visible, slides.length]);

  useEffect(() => {
    // ponytail: next/image can drop onLoad if decode() resolves after unmount,
    // and a failed image never fires either handler — same guard as Nav's.
    const t = setTimeout(() => setImageReady(true), 2500);
    return () => clearTimeout(t);
  }, []);

  if (!slides.length) return null;
  const { project: active, src, view } = slides[i];
  const next = (i + 1) % slides.length;

  return (
    <section ref={section} id="top" aria-label="Project slideshow" className="bg-cream px-3 pb-3 pt-[64px] md:px-4">
      <LoadingCurtain ready={imageReady} onOpened={signalHeroLoaded} />
      <div
        data-nav-dark
        className="hero-open relative h-[calc(100vh-84px)] min-h-[560px] overflow-hidden rounded-3xl bg-espresso md:rounded-4xl"
      >
        {visible && !paused && slides.length > 1 && (
          <Image
            src={slides[next].src}
            alt=""
            fill
            loading="eager"
            fetchPriority="low"
            sizes="100vw"
            className="pointer-events-none opacity-0"
          />
        )}
        {/* Crossfading carousel */}
        <AnimatePresence>
          <motion.div
            key={i}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: DURATION / 1000 + 1.3, ease: "easeOut" }}
            >
              <Image
                src={src}
                alt={`${active.title}, image ${view + 1} of ${active.images.length}`}
                fill
                loading="eager"
                sizes="100vw"
                className="object-cover"
                style={{ filter: "sepia(0.28) saturate(1.05) brightness(0.92)" }}
                onLoad={i === 0 ? () => setImageReady(true) : undefined}
                onError={i === 0 ? () => setImageReady(true) : undefined}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent" />

        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 to-transparent px-6 pb-28 pt-8 text-white md:px-10 md:pt-12">
          <h1 className="max-w-[680px] text-[clamp(1.9rem,4vw,3.8rem)] leading-[1.06] text-white">
            Building design &amp; permit drawings
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white md:text-base">
            Based in Oakville, serving Hamilton, Halton and the County of Brant.
          </p>
          <Link href="/book" className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-cream px-5 text-sm font-semibold text-ink hover:bg-white">
            Request a free consultation →
          </Link>
        </div>

        {/* Caption card */}
        <div className="absolute bottom-5 left-5 right-5 flex justify-start md:bottom-8 md:left-8 md:right-auto">
          <motion.div
            layout
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 w-full max-w-md rounded-2xl border border-cream/10 bg-ink/55 px-6 pb-6 pt-4 backdrop-blur-md md:max-w-lg"
          >
            <div className="mb-4 flex items-center justify-between border-b border-cream/25 pb-2 text-cream">
              <span className="text-xs tracking-[0.15em] tabular-nums">
                {String(i + 1).padStart(2, "0")} / {slides.length}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Previous image" className={control}
                  onClick={() => setI((i + slides.length - 1) % slides.length)}>←</button>
                <button type="button" aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  className={control} onClick={() => setPaused(!paused)}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d={paused ? "M3 1L15 8L3 15Z" : "M3 2h3v12H3z M10 2h3v12h-3z"} />
                  </svg>
                </button>
                <button type="button" aria-label="Next image" className={control}
                  onClick={() => setI(next)}>→</button>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-end justify-between gap-4 [overflow-wrap:anywhere]"
              >
                <div>
                  <h2 className="text-xl leading-tight text-cream md:text-2xl">
                    {active.name}
                  </h2>
                  <p className="mt-1 text-[0.7rem] uppercase tracking-[0.25em] text-sand">
                    {active.meta}
                  </p>
                </div>
                <Link
                  href={`/projects/${active.slug}`}
                  className="shrink-0 text-xs uppercase tracking-[0.25em] text-cream transition-colors hover:underline"
                >
                  View
                </Link>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
