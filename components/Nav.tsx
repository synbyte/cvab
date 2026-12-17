"use client";
import { usePathname } from "next/navigation";
import { Raleway } from "next/font/google";
import { useEffect, useState } from "react";
import { useCopilotReadable } from "@copilotkit/react-core";
import { formData } from "@/app/data/formData";
import { supportData } from "@/app/data/supportData";
import { docketData } from "@/app/data/docketData";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const raleway = Raleway({ subsets: ["latin"] });

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/support", label: "Groups/Resources" },
  { href: "/sms-opt-in", label: "SMS alerts" },
  { href: "/forms", label: "Forms" },
] as const;

const webReportLinks = [
  {
    href: "https://treatment-court.clark.wa.gov/?id=1",
    label: "DC/DOSA/FTC",
    id: "drop",
  },
  {
    href: "https://treatment-court.clark.wa.gov/?id=2",
    label: "Other",
  },
] as const;

function linkClass(pathname: string, href: string) {
  return pathname === href
    ? "underline decoration-1 decoration-wavy underline-offset-4"
    : "";
}

export default function Nav() {
  const pathname = usePathname();
  const [webReportOpen, setWebReportOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const hideNav =
    pathname.startsWith("/webadmin") ||
    pathname.startsWith("/court-admin") ||
    pathname.startsWith("/login") ||
    pathname === "/bootstrap";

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
      const target = event.target as HTMLElement;
      if (!target.closest(".web-report-dropdown")) {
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

  if (hideNav) return null;

  return (
  <>
    <nav
      className={`${raleway.className} top-0 z-40 fixed w-full py-3 shadow-md bg-white border-b border-gray-200 align-baseline flex`}
    >
      <ul className="text-gray-700 text-sm md:text-lg space-x-2 md:space-x-8 hidden sm:flex">
        {navLinks.map((item) => (
          <li key={item.href}>
            <a
              id="link"
              href={item.href}
              className={linkClass(pathname, item.href)}
            >
              {item.label}
            </a>
          </li>
        ))}
        <li className="text-orange-600 font-bold relative web-report-dropdown">
          <button
            type="button"
            className="cursor-pointer truncate bg-orange-100 border-2 border-orange-400 hover:bg-orange-200 transition-all rounded-full px-3 py-1"
            onClick={() => setWebReportOpen((o) => !o)}
            aria-expanded={webReportOpen}
          >
            Web Report
          </button>
          <div
            className={cn(
              "absolute right-1 animate-slide-down bg-white shadow-lg rounded-md mt-2 border border-gray-200 min-w-[10rem]",
              webReportOpen ? "block" : "hidden"
            )}
          >
            {webReportLinks.map((link) => (
              <a
                key={link.href}
                {...("id" in link ? { id: link.id } : {})}
                href={link.href}
                className="drop block px-4 py-2 hover:bg-gray-50 font-medium text-xs text-gray-700"
              >
                {link.label}
              </a>
            ))}
          </div>
        </li>
      </ul>

      <div className="flex sm:hidden justify-end items-center w-full px-5 py-2">
        <button
          type="button"
          className="rounded-md p-2 text-gray-700 hover:bg-gray-100"
          aria-label="Open menu"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen(true)}
        >
          <Menu className="h-7 w-7" />
        </button>
      </div>
    </nav>

    {/* Mobile slide-out */}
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
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <span className="text-lg font-semibold text-gray-800">Menu</span>
          <button
            type="button"
            className="rounded-md p-2 text-gray-600 hover:bg-gray-100"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <ul className="flex flex-col gap-1 overflow-y-auto px-3 py-4 text-base text-gray-700">
          {navLinks.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className={cn(
                  "block rounded-lg px-3 py-3 hover:bg-gray-50",
                  linkClass(pathname, item.href)
                )}
                onClick={() => setMobileNavOpen(false)}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li className="mt-2 border-t border-gray-100 pt-3">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-orange-600">
              Web Report
            </p>
            {webReportLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="block rounded-lg px-3 py-3 font-medium text-gray-800 hover:bg-orange-50"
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