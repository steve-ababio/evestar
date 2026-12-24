import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CookieConsent } from "@/components/site/CookieConsent";
import { Toaster } from "@/components/ui/sonner";
import { PageEntrance, SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Polished by Evestar Ghana — Cleaning Services in Accra",
    template: "%s | Polished by Evestar Ghana",
  },
  description: "Professional cleaning and mobile vehicle care in Accra. A sparkling touch you can trust.",
  authors: [{ name: "Polished by Evestar Ghana" }],
  openGraph: {
    title: "Polished by Evestar Ghana",
    description: "Professional cleaning and mobile vehicle care in Accra.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [{ url: "/images/evestar.ico", type: "image/png" }],
    shortcut: "/images/evestar-logo.png",
    apple: "/images/evestar-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>
          <SiteHeader />
          <main id="main-content" className="relative z-10">
            <PageEntrance>{children}</PageEntrance>
          </main>
          <SiteFooter />
          <CookieConsent />
          <Toaster />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
