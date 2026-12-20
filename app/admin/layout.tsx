import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Staff",
    template: "%s · SOHA Batch Trace",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
