import type { Metadata, Viewport } from "next";
import { Fraunces, Karla } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/config";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-karla",
  display: "swap",
});

const defaultDescription =
  "Scan the QR code on a SOHA Organics pack to see the batch details, the FPO farm it came from, and its lab report.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SOHA Organics · Batch Trace",
    template: "%s · SOHA Organics",
  },
  description: defaultDescription,
  applicationName: "SOHA Batch Trace",
  openGraph: {
    type: "website",
    siteName: "SOHA Organics",
    locale: "en_IN",
    url: "/",
    title: "SOHA Organics · Batch Trace",
    description: defaultDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SOHA Organics — Verified batch, traced to the farm",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SOHA Organics · Batch Trace",
    description: defaultDescription,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#eae7e2",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${fraunces.variable} ${karla.variable}`}>
      <body className="min-h-dvh bg-bg font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
