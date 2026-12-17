"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCopilotReadable } from "@copilotkit/react-core";
import { formData } from "@/app/data/formData";
import { supportData } from "@/app/data/supportData";
import { docketData } from "@/app/data/docketData";

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

function navLinkClass(pathname: string, href: string) {
  const active = pathname === href;
  return active ? "tc-nav-link tc-nav-link-active" : "tc-nav-link";
}

function WebReportMenu({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="dropdown-container relative list-none">
      <button
        type="button"
        onClick={onToggle}
        className="tc-nav-cta"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        Web Report
      </button>
      <div
        className={cn("tc-nav-menu animate-slide-down", isOpen ? "block" : "hidden")}
      >
        <a
          id="drop"
          href="https://treatment-court.clark.wa.gov/?id=1"
          className="tc-nav-menu-item"
        >
          DC/DOSA/FTC
        </a>
        <a
          href="https://treatment-court.clark.wa.gov/?id=2"
          className="tc-nav-menu-item"
        >
          Other
        </a>
      </div>
    </li>
  );
}

const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/support", label: "Groups/Resources" },
  { href: "/forms", label: "Forms" },
] as const;

const webReportLinks = [
  { href: "https://treatment-court.clark.wa.gov/?id=1", label: "DC/DOSA/FTC" },
  { href: "https://treatment-court.clark.wa.gov/?id=2", label: "Other" },
] as const;

export default function Nav() {
  const pathname = usePathname();
  const [webReportOpen, setWebReportOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useCopilotReadable({
    description: "Therapeutic Courts Forms and Documents",
    value: formData,
  });
  useCopilotReadable({
    description: "Support groups and resources",
    value: supportData,
  });
  useCopilotReadable({
    description: "Information on court dockets and zoom links",
    value: docketData,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".dropdown-container")) {
        setWebReportOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileNavOpen]);

  const desktopNavItems = (
    <>
      {primaryLinks.map((item) => (
        <li key={item.href} className="list-none">
          <a id="link" href={item.href} className={navLinkClass(pathname, item.href)}>
            {item.label}
          </a>
        </li>
      ))}
      <WebReportMenu
        isOpen={webReportOpen}
        onToggle={() => setWebReportOpen((o) => !o)}
      />
    </>
  );

  return (
    <>
      <nav className="tc-nav">
        <div className="tc-nav-inner">
          <a href="/" className="tc-nav-brand no-underline">
            TC Info
          </a>

          <ul className="tc-nav-links">{desktopNavItems}</ul>

          <div className="flex sm:hidden">
            <button
              type="button"
              className="tc-focus flex flex-col gap-1 rounded-panel border border-brand-100 bg-white p-2"
              aria-label="Open menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
            >
              <span className="block h-0.5 w-7 rounded bg-ink" />
              <span className="block h-0.5 w-7 rounded bg-ink" />
              <span className="block h-0.5 w-7 rounded bg-ink" />
            </button>
          </div>
        </div>
      </nav>

      <div
        className={cn(
          "fixed inset-0 z-50 sm:hidden transition-opacity duration-300",
          mobileNavOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden={!mobileNavOpen}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/40"
          aria-label="Close menu"
          tabIndex={mobileNavOpen ? 0 : -1}
          onClick={() => setMobileNavOpen(false)}
        />
        <aside
          className={cn(
            "absolute top-0 right-0 flex h-full w-[min(20rem,88vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out",
            mobileNavOpen ? "translate-x-0" : "translate-x-full"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex items-center justify-between border-b border-brand-100 px-5 py-4">
            <span className="text-lg font-semibold text-ink">Menu</span>
            <button
              type="button"
              className="tc-focus rounded-panel p-2 text-ink-muted hover:bg-brand-50"
              aria-label="Close menu"
              onClick={() => setMobileNavOpen(false)}
            >
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <ul className="flex flex-col gap-1 overflow-y-auto p-3">
            {primaryLinks.map((item) => (
              <li key={item.href} className="list-none">
                <a
                  href={item.href}
                  className={cn(
                    "block rounded-panel px-3 py-3",
                    navLinkClass(pathname, item.href)
                  )}
                  onClick={() => setMobileNavOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="mt-2 list-none border-t border-brand-100 pt-3">
              <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-brand-700">
                Web Report
              </p>
              {webReportLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="tc-nav-menu-item mx-1 block"
                  onClick={() => setMobileNavOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}