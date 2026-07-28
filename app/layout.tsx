import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sports Markets · Longshot",
  description: "Explore NFL, NBA, and NHL games, player props, and editable same-game parlays inside Longshot Markets.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
