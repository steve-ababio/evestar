import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { FinalCta, PageIntro } from "@/components/site/blocks";
import {
  ParallaxImage,
  ScrollReveal,
  SplitTextReveal,
} from "@/components/motion/primitives";
import { PurposeCards } from "@/components/site/PurposeCards";
import { AboutServicesGrid } from "@/components/site/AboutServicesGrid";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "A UK-founded cleaning brand bringing consistent, professional standards to homes and businesses across Accra.",
  openGraph: {
    title: "About Us — Polished by Evestar Ghana",
    description:
      "A UK-founded cleaning brand bringing consistent, professional standards to homes and businesses across Accra.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const values = [
  { title: "Professionalism", description: "Trained, uniformed teams who respect your space and time." },
  { title: "Reliability", description: "We arrive when agreed and finish what we promise." },
  { title: "Quality", description: "Professional equipment and products suited to every surface." },
  { title: "Attention to detail", description: "Corners, edges and touch-points never get overlooked." },
  { title: "Consistency", description: "Structured checklists keep every visit to the same standard." },
  { title: "Trust", description: "Supervised work and honest, tailored quotations." },
] as const;

const helpAreas = [
  {
    title: "Homes & Properties",
    description: "Post-construction handovers, move-in/move-out resets, and routine residential care.",
  },
  {
    title: "Offices & Hospitality",
    description: "Scheduled workplace, restaurant, and commercial cleaning around your operating hours.",
  },
  {
    title: "Events & Specialist Care",
    description: "Pre-, live-, and post-event attendants alongside carpet, sofa, and window detailing.",
  },
  {
    title: "Mobile Vehicle & Fleet",
    description: "On-site car detailing, commercial fleet washing, and heavy machinery cleaning.",
  },
] as const;

// Desktop staircase: rows step one column to the right (heading sits in column 1).
const valuePlacement = [
  "lg:col-start-2 lg:row-start-1",
  "lg:col-start-3 lg:row-start-1",
  "lg:col-start-3 lg:row-start-2",
  "lg:col-start-4 lg:row-start-2",
  "lg:col-start-4 lg:row-start-3",
  "lg:col-start-5 lg:row-start-3",
] as const;

export default function AboutPage() {
  return (
    <>
      <PageIntro
        eyebrow="About us"
        title="UK-founded. Now serving Accra."
        text={
          <>
            Consistent, supervisor-checked cleaning and mobile vehicle care for homes, businesses,
            events, and sites across Accra —{" "}
            <strong className="font-semibold text-primary">a sparkling touch you can trust.</strong>
          </>
        }
        showGrid
      />

      {/* Standalone About Description Section */}
      <section className="section">
        <div className="container-page">
          <div className="grid items-center gap-10 rounded-[2rem] bg-muted/60 px-5 py-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="lg:col-span-7">
              <ScrollReveal direction="up" distance={14}>
                <p className="eyebrow">Who we are</p>
              </ScrollReveal>
              <SplitTextReveal
                as="h2"
                text="More than removing dirt — a standard you can trust."
                className="mt-3 text-3xl leading-tight text-primary sm:text-4xl"
              />
              <ScrollReveal direction="up" distance={16} delay={0.1}>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                  Polished by Evestar is a professional cleaning brand operating in the United Kingdom and
                  Ghana. Our Ghana team provides cleaning and mobile vehicle care for residential, commercial,
                  industrial, and event customers across Accra.
                </p>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                  We believe professional cleaning is about more than removing dirt — it is presentation,
                  reliability, consistency, hygiene, and attention to detail. Our trained and supervised team
                  uses commercial-grade products, professional equipment, and structured service checklists to
                  complete every assignment to a high standard — delivering{" "}
                  <strong className="font-semibold text-primary">a sparkling touch you can trust.</strong>
                </p>
              </ScrollReveal>

              <ScrollReveal direction="up" distance={14} delay={0.18}>
                <ul className="mt-6 grid gap-2.5 text-sm text-primary sm:grid-cols-2">
                  {[
                    "Operating in the UK & Ghana",
                    "Trained & supervised local teams",
                    "Structured quality checklists",
                    "Commercial-grade tools & products",
                  ].map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 shrink-0 text-accent" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </ScrollReveal>
            </div>

            <div className="lg:col-span-5">
              <ParallaxImage
                src={images.interior}
                alt="Freshly cleaned living space in Accra by Polished by Evestar"
                width={1600}
                height={1104}
                intensity={32}
                className="aspect-[4/3] w-full rounded-3xl shadow-soft"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How We Help Section */}
      <section className="section pt-0">
        <div className="container-page">
          <div className="rounded-[2rem] bg-card p-2  sm:py-10 lg:py-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <ScrollReveal direction="up" distance={14}>
                  <p className="eyebrow">How we help</p>
                </ScrollReveal>
                <SplitTextReveal
                  as="h2"
                  text="Tailored support for every space, vehicle, and occasion."
                  className="mt-3 text-3xl leading-tight text-primary sm:text-4xl"
                />
                <ScrollReveal direction="up" distance={14} delay={0.08}>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Whether you are preparing a newly built property for handover, keeping an office spotless
                    for your staff, or booking mobile detailing at your doorstep, we assess every job
                    individually and deliver a clear plan and quotation.
                  </p>
                </ScrollReveal>
              </div>
              <Button asChild variant="mint" className="shrink-0">
                <Link href="/quote">
                  Request a Quote <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {helpAreas.map((area, idx) => (
                <ScrollReveal
                  key={area.title}
                  direction="up"
                  distance={14}
                  delay={idx * 0.05}
                  className="rounded-2xl bg-secondary/45 p-5"
                >
                  <span className="text-sm md:text-lg font-semibold tracking-wider opacity-30 text-accent uppercase">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 text-lg font-medium text-primary">{area.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {area.description}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* All Services Offered (Navbar-style Illustration Grid) */}
      <section className="section pt-0">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <ScrollReveal direction="up" distance={14}>
                <p className="eyebrow">Services offered</p>
              </ScrollReveal>
              <SplitTextReveal
                as="h2"
                text="Everything we clean, care for, and supply."
                className="mt-3 text-3xl leading-tight text-primary sm:text-4xl"
              />
              <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">
                Explore all 11 specialist cleaning, mobile vehicle care, and consumable supply services
                available across Accra.
              </p>
            </div>
            <Button asChild variant="soft">
              <Link href="/services">
                Compare all services <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>

          <AboutServicesGrid />
        </div>
      </section>

      <section className="section">
        <div className="container-page px-4">
          <div className="rounded-[2rem] bg-muted/50 py-6 px-4 md:p-12">
            {/* Header row */}
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <SplitTextReveal
                as="h2"
                text="Our Purpose"
                className="text-3xl sm:text-5xl md:text-7xl leading-none font-medium tracking-tight text-primary"
              />
              <ScrollReveal direction="up" distance={12} delay={0.1}>
                <p className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-primary">
                  © {new Date().getFullYear()}
                </p>
              </ScrollReveal>
            </div>

            {/* Staggered cards with curved connectors */}
            <PurposeCards />
          </div>
        </div>
      </section>

      <section className="section bg-primary text-primary-foreground">
        <div className="container-page grid grid-cols-1 sm:grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {/* Heading block (top-left) */}
          <div className="col-span-1 sm:col-span-2 mb-6 sm:mb-8 md:col-span-3 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:mb-0 lg:pr-6">
            <ScrollReveal direction="up" distance={16}>
              <p className="eyebrow text-mint">Core values</p>
              <h2 className="mt-4 text-3xl sm:text-4xl leading-tight font-medium tracking-tight uppercase md:text-5xl lg:text-4xl">
                What we stand for.
              </h2>
              <p className="mt-3 sm:mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
                Six principles guide every clean — from the first message to the final supervisor check.
              </p>
            </ScrollReveal>
          </div>

          {/* Staircase value tiles */}
          {values.map((v, i) => (
            <ScrollReveal
              key={v.title}
              direction="up"
              distance={18}
              delay={i * 0.06}
              className={`${valuePlacement[i]} ${i === 1 || i === 4 ? "bg-white" : "bg-muted"} flex min-h-[10.5rem] sm:aspect-square flex-col justify-between rounded-xl p-5 text-primary md:p-6`}
            >
              <span className="text-3xl font-medium tracking-tight md:text-4xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-base font-semibold md:text-lg">{v.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground md:text-[13px]">
                  {v.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
