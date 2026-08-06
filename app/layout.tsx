import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Markets • Longshot",
  description: "Explore crypto, sports, mention, and more markets across the Longshot Markets lobby.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* Share-card image export (Download / Copy image), loaded the same way
            the crypto prototype loads it. Exposes window.htmlToImage; the share
            actions degrade to a toast if it fails to load. */}
        <script src="https://unpkg.com/html-to-image@1.11.11/dist/html-to-image.js" async />
      </head>
      <body>{children}</body>
    </html>
  );
}
