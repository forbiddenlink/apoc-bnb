import type { Metadata } from "next";
import { Suspense } from "react";
import { Allerta_Stencil, IBM_Plex_Mono, IBM_Plex_Sans_Condensed } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";
import { ApocAiChat } from "@/components/chat/ApocAiChat";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { Toaster } from "@/components/ui/Toaster";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { KonamiCodeListener } from "@/components/features/KonamiCodeListener";
import { EmergencyBroadcast } from "@/components/ui/EmergencyBroadcast";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";
import { RouteProgress } from "@/components/ui/RouteProgress";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { PostHogProvider } from "@/components/PostHogProvider";
import { getSiteUrl } from "@/lib/site-url";

// Fallout-shelter placard type: stencil display, condensed text, mono for readings and codes.
const stencilDisplay = Allerta_Stencil({
  variable: "--font-stencil",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans_Condensed({
  variable: "--font-plex-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "APOC-BNB ☢️ | Survival is Luxury",
    template: "%s | APOC-BNB",
  },
  description:
    "The world's first (and last) premium rental platform for the post-apocalyptic elite. Book verified fallout-free bunkers, orbital suites, and hollowed-out mountains.",
  keywords: [
    "bunker",
    "apocalypse",
    "survival",
    "rental",
    "post-apocalyptic",
    "fallout shelter",
    "safe haven",
    "radiation-free",
  ],
  authors: [{ name: "APOC-BNB" }],
  creator: "APOC-BNB",
  publisher: "APOC-BNB",
  formatDetection: {
    email: false,
    telephone: false,
  },
  metadataBase: new URL(getSiteUrl()),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "APOC-BNB ☢️ | Survival is Luxury",
    description:
      "Book premium bunkers and safe havens in the post-apocalyptic wasteland.",
    siteName: "APOC-BNB",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "APOC-BNB ☢️ | Survival is Luxury",
    description: "The world's premium post-apocalyptic rental platform.",
    creator: "@apocbnb",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plexSans.variable} ${plexMono.variable} ${stencilDisplay.variable} antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:bg-primary focus:text-black focus:px-4 focus:py-2 focus:font-bold focus:text-sm"
        >
          Skip to main content
        </a>
        <PostHogProvider>
          <NuqsAdapter>
            <QueryProvider>
              <Suspense fallback={null}>
                <RouteProgress />
              </Suspense>
              <ErrorBoundary>
                {children}
                <NoiseOverlay />
                <ApocAiChat />
                <CookieConsent />
                <Toaster />
                <KeyboardShortcuts />
                <KonamiCodeListener />
                <EmergencyBroadcast />
              </ErrorBoundary>
              <Analytics />
              <SpeedInsights />
            </QueryProvider>
          </NuqsAdapter>
        </PostHogProvider>
      </body>
    </html>
  );
}
