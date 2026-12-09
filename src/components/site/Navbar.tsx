import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { nav } from "@/data/site";
import { siteNavigationSchema } from "@/data/seoSchemas";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 bg-deep border-b ${
        scrolled
          ? "border-deep-foreground/10 shadow-lg"
          : "border-transparent"
      }`}
    >
      {/* Schema.org SiteNavigationElement for SEO / GEO Menu Structure */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteNavigationSchema) }}
      />

      <div className="mx-auto flex h-18 max-w-[1400px] items-center justify-between px-5 py-3 md:px-10">
        {/* Brand Logo - Single Line */}
        <a href="/" className="group flex items-center gap-3 shrink-0">
          <span className="font-display text-xl tracking-wider text-gold md:text-2xl font-medium whitespace-nowrap">
            SHANMU
          </span>
          <span className="hidden xl:inline-block label-xs text-gold/70 tracking-[0.2em] border-l border-gold/30 pl-3 whitespace-nowrap">
            Website Developer
          </span>
        </a>

        {/* Desktop Nav - Guaranteed Single Line with Active Page Indicator */}
        <nav className="hidden items-center gap-5 xl:gap-7 lg:flex shrink-0" aria-label="Primary">
          {nav.map((item) => {
            const isActive = currentPath === item.href || (item.href !== "/" && currentPath.startsWith(item.href));

            return (
              <a
                key={item.href}
                href={item.href}
                className={`label-xs tracking-wider transition-all duration-200 whitespace-nowrap relative py-1 ${
                  isActive
                    ? "text-gold font-medium"
                    : "text-cream/85 hover:text-gold"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full bg-gold rounded-full" />
                )}
              </a>
            );
          })}
          <a
            href="/contact"
            className="label-xs border border-gold px-5 py-2.5 text-gold tracking-widest transition-all duration-300 hover:bg-gold hover:text-ink hover:shadow-md whitespace-nowrap shrink-0"
          >
            Let's Work Together
          </a>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
        >
          <span
            className={`h-px w-6 bg-cream transition-transform duration-300 ${open ? "translate-y-[3px] rotate-45" : ""}`}
          />
          <span
            className={`h-px w-6 bg-cream transition-transform duration-300 ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
          />
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 top-0 z-40 flex flex-col bg-deep px-6 pt-28 pb-12 transition-all duration-500 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-6" aria-label="Mobile">
          {nav.map((item) => {
            const isActive = currentPath === item.href || (item.href !== "/" && currentPath.startsWith(item.href));
            return (
              <a
                key={item.href}
                href={item.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className={`font-display text-4xl transition-colors ${
                  isActive ? "text-gold" : "text-cream hover:text-gold"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
        <a
          href="/contact"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          className="label-xs mt-auto block bg-gold px-6 py-4 text-center text-ink font-semibold tracking-wider hover:bg-gold/90 transition-colors"
        >
          Let's Work Together
        </a>
      </div>
    </header>
  );
}
