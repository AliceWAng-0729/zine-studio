import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CUT / PASTE — Zine Studio",
  description: "An experimental little studio for making photo zines.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
