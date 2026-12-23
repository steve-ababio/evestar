"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Cookie } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/primitives";
import {
  applyCookieConsent,
  readStoredConsent,
  type CookiePreferences,
} from "@/lib/cookies";

type CookieRowKey = "necessary" | "preferences" | "analytics" | "advertising";

const COOKIE_DETAILS: Record<
  CookieRowKey,
  { title: string; description: string }
> = {
  necessary: {
    title: "Strictly necessary cookies",
    description:
      "Necessary cookies help make a website usable by enabling basic function like navigation and access to secure areas of the website. The website cannot function properly without these cookies.",
  },
  preferences: {
    title: "Visitor preferences",
    description:
      "Preference cookies enable our website to remember information that changes the way the site behaves or looks, such as your preferred service area or recent selections.",
  },
  analytics: {
    title: "Analytics cookies",
    description:
      "Analytics cookies help us understand how visitors interact with our website by collecting and reporting anonymous usage information.",
  },
  advertising: {
    title: "Advertising cookies",
    description:
      "Advertising cookies are used to deliver relevant cleaning service promotions and measure the effectiveness of our campaigns.",
  },
};

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Toggle ${label}`}
      onClick={onChange}
      className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e2e2e]/40 ${
        checked ? "bg-[#2e2e2e]" : "bg-[#e2e4e8]"
      }`}
    >
      <span
        className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
          checked ? "translate-x-[18px]" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [view, setView] = useState<"summary" | "config">("summary");
  const [expandedRow, setExpandedRow] = useState<CookieRowKey | null>("necessary");
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [advertising, setAdvertising] = useState(false);
  const reduced = useReducedMotion();
  const dragBoundsRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    const saved = readStoredConsent();
    if (!saved) {
      setVisible(true);
    } else {
      setPreferences(saved.preferences);
      setAnalytics(saved.analytics);
      setAdvertising(saved.advertising);
      applyCookieConsent(saved);
    }

    const handleOpen = () => {
      const latest = readStoredConsent();
      if (latest) {
        setPreferences(latest.preferences);
        setAnalytics(latest.analytics);
        setAdvertising(latest.advertising);
      }
      setView("config");
      setVisible(true);
    };
    window.addEventListener("open-cookie-settings", handleOpen);
    return () => window.removeEventListener("open-cookie-settings", handleOpen);
  }, []);

  function saveConsent(next: Omit<CookiePreferences, "necessary" | "updatedAt">) {
    const payload: CookiePreferences = {
      necessary: true,
      ...next,
      updatedAt: new Date().toISOString(),
    };
    applyCookieConsent(payload);
    setVisible(false);
  }

  function handleAcceptAll() {
    setPreferences(true);
    setAnalytics(true);
    setAdvertising(true);
    saveConsent({ preferences: true, analytics: true, advertising: true });
  }

  function handleSaveSettings() {
    saveConsent({ preferences, analytics, advertising });
  }

  function toggleAccordion(key: CookieRowKey) {
    setExpandedRow((curr) => (curr === key ? null : key));
  }

  return (
    <>
      {/* Full-viewport drag bounds for the floating cookie icon */}
      <div
        ref={dragBoundsRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-4 z-40 sm:inset-6"
      />

      <AnimatePresence>
        {!visible && (
          <motion.button
            type="button"
            aria-label="Manage cookie preferences (drag to move)"
            title="Drag to move · Click to manage cookies"
            drag
            dragConstraints={dragBoundsRef}
            dragElastic={0.08}
            dragMomentum={false}
            onDragStart={() => {
              didDragRef.current = true;
            }}
            onClick={() => {
              if (didDragRef.current) {
                didDragRef.current = false;
                return;
              }
              setView("config");
              setVisible(true);
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
            whileHover={reduced ? undefined : { scale: 1.06 }}
            whileTap={reduced ? undefined : { scale: 0.95 }}
            whileDrag={{ scale: 1.1 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="fixed bottom-4 left-4 z-40 grid size-11 touch-none cursor-grab place-items-center rounded-full border border-black/[0.08] bg-white/95 text-[#2f2f2f] shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-md transition-colors hover:bg-[#2f2f2f] hover:text-white active:cursor-grabbing sm:bottom-6 sm:left-6"
          >
            <Cookie className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {visible && (
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-label={view === "summary" ? "Cookies Policy" : "Cookies Configuration"}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="fixed bottom-4 left-4 right-4 z-50 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[27.5rem]"
        >
          <div className="rounded-xl border border-black/[0.06] bg-white p-7 text-[#222222] shadow-[0_16px_48px_rgba(0,0,0,0.1)]">
            {view === "summary" ? (
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight text-[#1a1a1a]">
                  Cookies Policy
                </h2>
                <div className="mt-3 space-y-2.5 text-[11.5px] leading-[1.6] text-[#4a4a4a]">
                  <p>
                    We use our own cookies, as well as those of third parties, for individual as
                    well as repeated sessions, in order to make the navigation of our website easy
                    and safe for our users.
                  </p>
                  <p>
                    In turn, we use cookies to measure and obtain statistical data about the
                    navigation of the users. You can configure and accept the use of the cookies,
                    and modify your consent options, at any time. You can read more information
                    about our{" "}
                    <button
                      type="button"
                      onClick={() => setView("config")}
                      className="cursor-pointer font-medium text-[#1a1a1a] underline underline-offset-2 hover:text-black"
                    >
                      Cookie Policy
                    </button>
                    .
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="cursor-pointer rounded-md bg-[#2f2f2f] px-8 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1a1a1a]"
                  >
                    Accept All
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("config")}
                    className="cursor-pointer text-xs font-medium text-[#2f2f2f] underline underline-offset-4 transition-colors hover:text-black"
                  >
                    Manage cookies
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight text-[#1a1a1a]">
                  Cookies Configuration
                </h2>
                <p className="mt-3 text-[11.5px] leading-[1.6] text-[#4a4a4a]">
                  We use our own cookies, as well as those of third parties, for individual as well
                  as repeated sessions, in order to make the navigation of our website easy and safe
                  for our users.
                </p>

                <div className="mt-5 space-y-3.5">
                  {(
                    [
                      { key: "necessary", alwaysActive: true },
                      {
                        key: "preferences",
                        checked: preferences,
                        onChange: () => setPreferences((v) => !v),
                      },
                      {
                        key: "analytics",
                        checked: analytics,
                        onChange: () => setAnalytics((v) => !v),
                      },
                      {
                        key: "advertising",
                        checked: advertising,
                        onChange: () => setAdvertising((v) => !v),
                      },
                    ] as const
                  ).map((row) => {
                    const isOpen = expandedRow === row.key;
                    const detail = COOKIE_DETAILS[row.key];

                    return (
                      <div key={row.key}>
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => toggleAccordion(row.key)}
                            aria-expanded={isOpen}
                            className="inline-flex cursor-pointer items-center gap-2 text-left text-[12.5px] font-medium text-[#1a1a1a] hover:text-black"
                          >
                            {isOpen ? (
                              <ChevronUp className="size-3.5 shrink-0 text-[#4a4a4a]" />
                            ) : (
                              <ChevronDown className="size-3.5 shrink-0 text-[#4a4a4a]" />
                            )}
                            <span>{detail.title}</span>
                          </button>

                          {"alwaysActive" in row ? (
                            <span className="text-[11px] font-medium text-[#2f2f2f]">
                              Always active
                            </span>
                          ) : (
                            <ToggleSwitch
                              checked={row.checked}
                              onChange={row.onChange}
                              label={detail.title}
                            />
                          )}
                        </div>

                        {isOpen && (
                          <p className="mt-2 pl-5.5 text-[10.5px] leading-[1.55] text-[#555555]">
                            {detail.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="cursor-pointer rounded-md bg-[#2f2f2f] px-8 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1a1a1a]"
                  >
                    Accept All
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="cursor-pointer text-[11.5px] font-medium text-[#2f2f2f] underline underline-offset-4 transition-colors hover:text-black"
                  >
                    Save Settings
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
