"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";


const links = [
  { label: "Projects", href: "/projects", plus: false },
  { label: "Blog", href: "/blog", plus: false },
  { label: "Office", href: "/office", plus: true },
];

const pill =
  "flex items-center gap-1.5 font-semibold rounded-lg  bg-cream/60 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-ink backdrop-blur-md transition-colors duration-500 hover:bg-cream/75";

const services = [
  {
    "slug": "residential",
    "name": "Residential Design"
  },
  {
    "slug": "commercial",
    "name": "Commercial Design"
  },
  {
    "slug": "development",
    "name": "Development & Municipal Approvals"
  },
  {
    "slug": "permits",
    "name": "Building Permits & Technical Services"
  },
  {
    "slug": "interiors",
    "name": "Interior Design & Visualization"
  },
  {
    "slug": "construction",
    "name": "Construction & Project Management"
  }
];

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Off the homepage there's no hero, and bare hash links have no target — send
  // them back to the homepage section instead.
  const resolve = (h: string) => (h.startsWith("#") && !isHome ? `/${h}` : h);

  const [servicesOpen, setServicesOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lenis = useLenis();

  function visitCategory(event: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setServicesOpen(false);
    setMenuOpen(false);
    const id = 'services-' + slug;
    const target = document.getElementById(id);
    if (!isHome || !target) return;
    event.preventDefault();
    event.stopPropagation();
    window.history.replaceState(null, '', '/#' + id);
    requestAnimationFrame(() => {
      if (lenis) lenis.scrollTo(target, { force: true, immediate: true, offset: -72 });
      else target.scrollIntoView();
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  // Close the mobile menu (and stop fighting Lenis for scroll) on route change.
  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!servicesOpen && !menuOpen) return;
    function dismiss(event: Event) {
      if (event.target instanceof Element && event.target.closest("[data-shafe-nav]")) return;
      setServicesOpen(false);
      setMenuOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      document.getElementById(servicesOpen ? "services-toggle" : "menu-toggle")?.focus();
      setServicesOpen(false);
      setMenuOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen, servicesOpen]);

  useEffect(() => {
    if (!menuOpen || !lenis) return;
    document.body.style.overflow = "hidden";
    lenis.stop();
    return () => {
      document.body.style.overflow = "";
      lenis.start();
    };
  }, [menuOpen, lenis]);

  // Flip to light text whenever a [data-nav-dark] region sits behind the navbar.
  useEffect(() => {
    const probeY = 32; // ~vertical center of the navbar
    let raf = 0;
    const check = () => {
      raf = 0;
      const over = Array.from(
        document.querySelectorAll<HTMLElement>("[data-nav-dark]"),
      ).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= probeY && r.bottom >= probeY;
      });
      setDark(over);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // No entrance animation: the loading curtain (z-100, above this) already
  // covers the whole page while it's up, so the nav — blur included — is
  // fully settled underneath it and just appears, already resolved, the
  // instant the curtain opens, instead of visibly popping in afterward.
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-transparent">
      {/* Progressive blur: fades the blur out at the bottom so there's no hard edge.
          translateZ(0) forces its own compositing layer — mobile Safari otherwise
          can fail to repaint backdrop-filter continuously during fast scroll on a
          fixed element, briefly showing unblurred content through the gap. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[180%] transform-[translateZ(0)] backdrop-blur-md will-change-transform [-webkit-mask-image:linear-gradient(to_bottom,black_35%,transparent)] [mask-image:linear-gradient(to_bottom,black_35%,transparent)]"
      />
      <nav data-shafe-nav="" className="relative flex items-center justify-between px-5 py-3 md:px-8">
        <Link
          href={resolve("/")}
          aria-label="SHAFE Design Studio, home"
          className={`flex h-9 shrink-0 flex-col items-start justify-center whitespace-nowrap font-display leading-none transition-colors duration-500 md:h-10 lg:flex-row lg:items-center lg:gap-[0.4em] lg:text-[25px] lg:[&>span]:tracking-[0.08em] ${
            dark ? "text-white" : "text-[#3b322a]"
          }`}
        >
          <span className="max-lg:text-[18px] max-lg:tracking-[0.12em]">SHAFE</span>
          <span className="max-lg:text-[10px] max-lg:tracking-[0.13em]">DESIGN STUDIO</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="relative hidden lg:block">
            <button id="services-toggle" type="button" className={pill} aria-expanded={servicesOpen}
              aria-controls="services-list" onClick={() => setServicesOpen(!servicesOpen)}>
              Services <span aria-hidden>{servicesOpen ? "−" : "+"}</span>
            </button>
            <div id="services-list" hidden={!servicesOpen} className="absolute right-0 top-full mt-2 w-[310px] max-h-[75dvh] overflow-y-auto rounded-xl bg-ink p-3 text-cream shadow-lg">
              {services.map(service => (
                <Link key={service.slug} href={`/#services-${service.slug}`} onClick={(event) => visitCategory(event, service.slug)}
                  className="flex min-h-[44px] items-center rounded-lg px-4 text-sm hover:bg-cream/10 focus:bg-cream/10">
                  {service.name}
                </Link>
              ))}
            </div>
          </div>
          {links.map((l) => (
            <Link
              key={l.label}
              href={resolve(l.href)}
              className={`${pill} hidden lg:flex`}
            >
              {l.label}
              {l.plus && <span className="text-sm leading-none">+</span>}
            </Link>
          ))}

          <Link
            href={resolve("/book")}
            className="flex items-center gap-1.5 rounded-lg bg-terracotta min-h-[44px] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-cream backdrop-blur-md transition-colors duration-500 hover:bg-clay"
          >
            Book Now
          </Link>

          <button
            type="button"
            id="menu-toggle" onClick={() => { setServicesOpen(false); setMenuOpen((o) => !o); }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="relative flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg bg-cream/60 backdrop-blur-md transition-colors duration-500 hover:bg-cream/75 lg:hidden"
          >
            <motion.span
              className="absolute left-1/2 top-1/2 -ml-2.5 h-[1.5px] w-5 bg-ink"
              animate={{ y: menuOpen ? 0 : -6, rotate: menuOpen ? 45 : 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.span
              className="absolute left-1/2 top-1/2 -ml-2.5 h-[1.5px] w-5 bg-ink"
              animate={{ opacity: menuOpen ? 0 : 1 }}
              transition={{ duration: 0.2 }}
            />
            <motion.span
              className="absolute left-1/2 top-1/2 -ml-2.5 h-[1.5px] w-5 bg-ink"
              animate={{ y: menuOpen ? 0 : 6, rotate: menuOpen ? -45 : 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              data-lenis-prevent="" className="absolute max-h-[calc(100dvh-80px)] overflow-y-auto inset-x-3 top-full mt-2 flex flex-col gap-1 rounded-xl border border-cream/10 bg-ink/90 p-3 backdrop-blur-md lg:hidden"
            >
              <p className="px-4 pt-3 text-xs uppercase tracking-widest text-sand">Services</p>
              {services.map(service => (
                <Link key={service.slug} href={`/#services-${service.slug}`} onClick={(event) => visitCategory(event, service.slug)}
                  className="flex min-h-[44px] items-center rounded-lg px-4 text-base text-cream hover:bg-cream/10">
                  {service.name}
                </Link>
              ))}
              <div className="my-2 border-t border-cream/25" />
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={resolve(l.href)} onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition-colors hover:bg-cream/10"
                >
                  {l.label}
                  {l.plus && " +"}
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
