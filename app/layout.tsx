import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RivalPulse — Know Everything Your Competitors Did Last Week",
  description: "Competitive intelligence for startup founders. Monitor competitors and get a weekly AI-written brief every Monday morning.",
  openGraph: {
    title: "RivalPulse — Competitive Intelligence for Founders",
    description: "Monitor your competitors. Get a weekly AI brief every Monday. Start free.",
    url: "https://rivalpulse.tech",
    siteName: "RivalPulse",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
