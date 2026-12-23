"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/site";
import { ServiceCardIllustration } from "@/components/site/ServiceNavIllustrations";
import { StaggerGroup, StaggerItem } from "@/components/motion/primitives";

type ServiceGridItem = {
  slug: string;
  title: string;
  tagline: string;
  href: string;
  badge?: string;
};

const items: ServiceGridItem[] = [
  ...services.map((s) => ({
    slug: s.slug,
    title: s.title,
    tagline: s.tagline,
    href: `/services/${s.slug}`,
    ...(s.slug === "mobile-vehicle-care" ? { badge: "Popular" } : {}),
  })),
  {
    slug: "all-services",
    title: "All Services",
    tagline: "Compare every residential, commercial & vehicle plan.",
    href: "/services",
  },
];

export function AboutServicesGrid() {
  const [activeSlug, setActiveSlug] = useState<string>(services[0]?.slug ?? "post-construction-cleaning");

  return (
    <StaggerGroup
      stagger={0.04}
      className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => {
        const isFeatured = activeSlug === item.slug;
        return (
          <StaggerItem key={item.slug}>
            <Link
              href={item.href}
              onMouseEnter={() => setActiveSlug(item.slug)}
              onFocus={() => setActiveSlug(item.slug)}
              className={`group relative flex h-[12.5rem] flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-colors duration-200 ${
                isFeatured
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/80 bg-card text-primary hover:border-primary/30"
              }`}
            >
              <div className="relative z-10 pr-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[1.02rem] leading-snug font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <ArrowUpRight
                    className={`size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isFeatured ? "text-mint" : "text-primary/45 group-hover:text-primary"
                    }`}
                  />
                </div>
                <p
                  className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                    isFeatured ? "text-primary-foreground/75" : "text-muted-foreground"
                  }`}
                >
                  {item.tagline}
                </p>
                {item.badge && (
                  <span
                    className={`mt-2.5 inline-flex w-fit rounded-md px-2.5 py-0.5 text-[10px] font-medium ${
                      isFeatured
                        ? "bg-mint text-primary"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>

              <div className="pointer-events-none relative -mr-2 -mb-2 self-end">
                <ServiceCardIllustration slug={item.slug} dark={isFeatured} />
              </div>
            </Link>
          </StaggerItem>
        );
      })}
    </StaggerGroup>
  );
}
