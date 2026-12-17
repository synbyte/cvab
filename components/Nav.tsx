"use client";
import { usePathname } from "next/navigation";
import { Raleway } from "next/font/google";
import { useEffect, useState } from "react";
import { useCopilotReadable } from "@copilotkit/react-core";
import { formData } from "@/app/data/formData";
import { supportData } from "@/app/data/supportData";
import { docketData } from "@/app/data/docketData";

const raleway = Raleway({ subsets: ["latin"] });

export default function Nav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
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
    const handleClickOutside = (event: any) => {
      if (!event.target.closest(".dropdown-container")) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  if (hideNav) return null;

  return (
    <nav
      className={`${raleway.className} top-0 z-40 fixed w-full py-3 shadow-md bg-white border-b border-gray-200 align-baseline flex`}
    >
      <ul
        className={`text-gray-700 text-sm md:text-lg space-x-2 md:space-x-8 hidden sm:flex `}
      >
        <li className="">
          <a
            id="link"
            href="/"
            className={
              pathname === "/"
                ? "underline decoration-1 decoration-wavy transition-all underline-offset-4"
                : ""
            }
          >
            Home
          </a>
        </li>
        <li className="">
          <a
            id="link"
            href="/support"
            className={
              pathname === "/support"
                ? "underline decoration-1 decoration-wavy transition-all underline-offset-4"
                : ""
            }
          >
            Groups/Resources
          </a>
        </li>
        <li className="">
          <a
            id="link"
            href="/sms-opt-in"
            className={
              pathname === "/sms-opt-in"
                ? "underline decoration-1 decoration-wavy transition-all underline-offset-4"
                : ""
            }
          >
            SMS alerts
          </a>
        </li>
        <li className="">
          <a
            id="link"
            href="/forms"
            className={
              pathname === "/forms"
                ? "underline decoration-1 decoration-wavy transition-all underline-offset-4 "
                : ""
            }
          >
            Forms
          </a>
        </li>
        <li className="text-orange-600 font-bold relative dropdown-container">
          <span
            className="cursor-pointer truncate bg-orange-100 border-2 border-orange-400 hover:bg-orange-200 transition-all rounded-full px-3 py-1"
            onClick={() => setIsOpen(!isOpen)}
          >
            Web Report
          </span>
          <div
            className={`absolute right-1 animate-slide-down ${
              isOpen ? "block" : "hidden"
            } bg-white shadow-lg rounded-md mt-2 border border-gray-200`}
          >
            <a
              id="drop"
              href="https://treatment-court.clark.wa.gov/?id=1"
              className="drop block px-4 py-2 hover:bg-gray-50 font-medium text-xs text-gray-700"
            >
              DC/DOSA/FTC
            </a>
            <a
              href="https://treatment-court.clark.wa.gov/?id=2"
              className="drop block px-4 py-2 hover:bg-gray-50 font-medium text-xs text-gray-700"
            >
              Other
            </a>
          </div>
        </li>
      </ul>
      <div className="justify-end flex sm:hidden text-gray-700 w-full py-2 px-5">
        <div className="relative group">
          <div className="flex flex-col space-y-[2px]">
            <span className="w-8 h-[6px] border-b-[3px] border-gray-700 rounded-md"></span>
            <span className="w-8 h-[6px] border-b-[3px] border-gray-700 rounded-md"></span>
            <span className="w-8 h-[6px] border-b-[3px] border-gray-700 rounded-md"></span>
          </div>

          <div className="absolute right-0 hidden group-hover:block bg-white text-gray-700 flex-col mt-2 py-4 px-1 rounded-md shadow-lg border border-gray-200">
            <ul className={`text-gray-700 flex flex-col space-y-2`}>
              <li className="">
                <a
                  id="link"
                  href="/"
                  className={
                    pathname === "/"
                      ? "underline decoration-1 decoration-wavy transition-all underline-offset-4"
                      : ""
                  }
                >
                  Home
                </a>
              </li>
              <li className="">
                <a
                  id="link"
                  href="/support"
                  className={
                    pathname === "/support"
                      ? "underline decoration-1 decoration-wavy transition-all underline-offset-4"
                      : ""
                  }
                >
                  Groups/Resources
                </a>
              </li>
              <li className="">
                <a id="link" href="/sms-opt-in">
                  SMS alerts
                </a>
              </li>
              <li className="">
                <a
                  id="link"
                  href="/forms"
                  className={
                    pathname === "/forms"
                      ? "underline decoration-1 decoration-wavy transition-all underline-offset-4 "
                      : ""
                  }
                >
                  Forms
                </a>
              </li>
              <li className="text-orange-600 font-bold relative dropdown-container">
                <span
                  className="cursor-pointer truncate transition-all rounded-full px-3 py-1 bg-orange-100 border-2 border-orange-400"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  Web Report
                </span>
                <div
                  className={`absolute right-1 animate-slide-down ${
                    isOpen ? "block" : "hidden"
                  } bg-white shadow-lg rounded-md mt-2 border border-gray-200`}
                >
                  <a
                    id="drop"
                    href="https://treatment-court.clark.wa.gov/?id=1"
                    className="drop block px-4 py-2 hover:bg-gray-50 font-medium text-xs text-gray-700"
                  >
                    DC/DOSA/FTC
                  </a>
                  <a
                    href="https://treatment-court.clark.wa.gov/?id=2"
                    className="drop block px-4 py-2 hover:bg-gray-50 font-medium text-xs text-gray-700"
                  >
                    Other
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
