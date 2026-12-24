"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowUpRight, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { images, type Service } from "@/lib/site";
import { ScrollReveal, SplitTextReveal } from "@/components/motion/primitives";

type TransformationItem = {
  id: string;
  category: Service["category"];
  title: string;
  summary: string;
  serviceSlug: string;
  duration: string;
  beforeImage: string;
  afterImage: string;
  beforeFilterClass?: string;
};

const transformations: TransformationItem[] = [
  {
    id: "sofa",
    category: "Specialist",
    title: "Sofa & Fabric Deep Extraction",
    summary: "Stubborn coffee spills, ground-in dust, and cushion dullness lifted with controlled steam extraction.",
    serviceSlug: "sofa-upholstery-cleaning",
    duration: "2 hrs · East Legon",
    beforeImage: "/images/transformations/sofa-before.jpg",
    afterImage: "/images/transformations/sofa-after.jpg",
  },
  {
    id: "kitchen",
    category: "Property",
    title: "Post-Construction Builders Clean",
    summary: "Fine plaster dust, paint residue, and site debris cleared to leave surfaces gleaming and move-in ready.",
    serviceSlug: "post-construction-cleaning",
    duration: "1 day · Airport Residential",
    beforeImage: "/images/transformations/kitchen-before.jpg",
    afterImage: "/images/transformations/kitchen-after.jpg",
  },
  {
    id: "vehicle",
    category: "Vehicle",
    title: "Mobile Vehicle & Leather Detailing",
    summary: "Muddy mats, console dust, and seat grime restored on-site with deep vacuuming and leather conditioning.",
    serviceSlug: "mobile-vehicle-care",
    duration: "90 min · Cantonments",
    beforeImage: "/images/transformations/car-before.jpg",
    afterImage: "/images/transformations/car-after.jpg",
  },
  {
    id: "carpet",
    category: "Specialist",
    title: "Carpet & Rug Deep Extraction",
    summary: "Muddy footprints, beverage stains, and matted fibers deep-extracted for a fresh, soft finish.",
    serviceSlug: "carpet-cleaning",
    duration: "2 hrs · Dzorwulu",
    beforeImage: images.carpetBefore,
    afterImage: images.carpetAfter,
  },
  {
    id: "window",
    category: "Specialist",
    title: "Streak-Free Window & Glass Polish",
    summary: "Rain streaks, water spots, and dust film cleared from interior and exterior glass, frames, and sills.",
    serviceSlug: "window-cleaning",
    duration: "3 hrs · Labone",
    beforeImage: images.windowBefore,
    afterImage: images.windowAfter,
  },
  {
    id: "moveinout",
    category: "Property",
    title: "Move-In & Move-Out Handover Clean",
    summary: "Top-to-bottom sanitising of floors, cupboards, skirting boards, and sliding glass for moving day.",
    serviceSlug: "move-in-move-out-cleaning",
    duration: "4 hrs · Trasacco",
    beforeImage: images.moveBefore,
    afterImage: images.moveAfter,
  },
  {
    id: "event",
    category: "Specialist",
    title: "Event & Venue Turnaround",
    summary: "Complete post-event cleanup of spills, confetti, waste, and floors to restore venues promptly.",
    serviceSlug: "event-cleaning",
    duration: "3 hrs · Osu",
    beforeImage:images.eventsBefore,
    afterImage: images.eventsAfter,
  },
  {
    id: "machinery",
    category: "Vehicle",
    title: "Tipper Trucks & Heavy Machinery",
    summary: "High-pressure site degreasing removing compacted mud and laterite dust from plant and fleet units.",
    serviceSlug: "heavy-machinery-cleaning",
    duration: "3 hrs · Spintex & Tema",
    beforeImage: images.truckBefore,
    afterImage: images.truckAfter,
  },
  // {
  //   id: "commercial",
  //   category: "Commercial",
  //   title: "Commercial Office & Glass Care",
  //   summary: "Scheduled desk sanitisation, glass partitions, and floor care timed around your operating hours.",
  //   serviceSlug: "commercial-cleaning",
  //   duration: "Routine · Ridge",
  //   beforeImage: images.commercial,
  //   afterImage: images.commercial,
  //   beforeFilterClass: "brightness-[0.78] contrast-[0.9] sepia-[0.22] saturate-[0.75]",
  // },
  // {
  //   id: "restaurant",
  //   category: "Commercial",
  //   title: "Restaurant & Hospitality Cleaning",
  //   summary: "Front-of-house dining rooms, bar counters, and washrooms prepped spotless before doors open.",
  //   serviceSlug: "restaurant-hospitality-cleaning",
  //   duration: "Daily · Osu & Cantonments",
  //   beforeImage: images.office,
  //   afterImage: images.office,
  //   beforeFilterClass: "brightness-[0.78] contrast-[0.9] sepia-[0.22] saturate-[0.75]",
  // },
  // {
  //   id: "supplies",
  //   category: "Supplies",
  //   title: "Managed Cleaning Supplies Restock",
  //   summary: "Disinfectants, paper consumables, and commercial tools delivered and organised on schedule.",
  //   serviceSlug: "cleaning-supplies",
  //   duration: "Scheduled · Accra-wide",
  //   beforeImage: images.supplies,
  //   afterImage: images.supplies,
  //   beforeFilterClass: "brightness-[0.78] contrast-[0.9] sepia-[0.25] saturate-[0.65]",
  // },
];

const CATEGORIES: Array<"All" | Service["category"]> = [
  "All",
  "Property",
  "Commercial",
  "Specialist",
  "Vehicle",
  "Supplies",
];

function BeforeAfterCard({ item, index }: { item: TransformationItem; index: number }) {
  const [position, setPosition] = useState(52);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  function updateFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, pct)));
  }

  return (
    <ScrollReveal
      direction="up"
      distance={20}
      delay={Math.min(index, 5) * 0.06}
      className="group flex flex-col overflow-hidden rounded-[1.75rem] border border-border/80 bg-card"
    >
      {/* Interactive Before / After Slider Viewport */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={`Compare before and after for ${item.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 5));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 5));
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden bg-muted touch-none"
      >
        {/* AFTER image (full base layer) */}
        <img
          src={item.afterImage}
          alt={`${item.title} — after cleaning`}
          loading="lazy"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* BEFORE image (clipped from right to current slider position) */}
        <div
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={item.beforeImage}
            alt={`${item.title} — before cleaning`}
            loading="lazy"
            draggable={false}
            className={`h-full w-full object-cover ${item.beforeFilterClass ?? ""}`}
          />
        </div>

        {/* Top Corner Glassified Badges (click to quick-snap) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPosition(88);
          }}
          className="absolute top-3.5 left-3.5 z-10 cursor-pointer rounded-full bg-black/30 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md backdrop-saturate-150 transition-all hover:bg-black/45"
        >
          Before
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPosition(12);
          }}
          className="absolute top-3.5 right-3.5 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/25 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-white  backdrop-blur-md backdrop-saturate-150 transition-all hover:bg-white/35"
        >
          After
        </button>

        {/* Vertical Divider Line + Circular Drag Handle */}
        <div
          style={{ left: `${position}%` }}
          className="pointer-events-none absolute inset-y-0 z-10 -translate-x-1/2"
        >
          <div className="h-full w-[2px] bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
          <div className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-white text-primary shadow-lg">
            <ArrowLeftRight className="size-4" />
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

export function BeforeAfterShowcase({ defaultShowAll = false }: { defaultShowAll?: boolean }) {
  const [category, setCategory] = useState<"All" | Service["category"]>("All");

  const visibleItems = useMemo(() => {
    if (!defaultShowAll) return transformations.slice(0, 3);
    if (category === "All") return transformations;
    return transformations.filter((t) => t.category === category);
  }, [defaultShowAll, category]);

  return (
    <section id="transformations" className="container-page scroll-mt-24 py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <ScrollReveal direction="up" distance={14}>
            <p className="eyebrow">Real transformations</p>
          </ScrollReveal>
          <SplitTextReveal
            as="h2"
            text="See the Polished Difference"
            className="mt-2.5 text-3xl leading-tight text-primary md:text-4xl"
          />
          <p className="mt-2.5 text-sm text-muted-foreground md:text-base">
            Drag the slider across any card to compare spaces and vehicles before and after our
            supervisor-checked clean.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!defaultShowAll && (
            <Link
              href="/why-choose-us#transformations"
              className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-5 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-mint"
            >
              Show all ({transformations.length})
              <ArrowUpRight className="size-3.5" />
            </Link>
          )}
          <Link
            href="/quote"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-accent"
          >
            Request a Quote
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {defaultShowAll && (
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item, idx) => (
          <BeforeAfterCard key={item.id} item={item} index={idx} />
        ))}
      </div>
    </section>
  );
}
