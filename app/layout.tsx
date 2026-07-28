import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Markets · Longshot",
  description: "Explore crypto, sports, and featured mention markets across the Longshot Markets lobby.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
