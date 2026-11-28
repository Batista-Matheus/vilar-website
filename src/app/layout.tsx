import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vilar | Property operations",
  description:
    "Vilar is the operating system for multifamily buildings — Manager OS, Resident, Vendor, and Head Office in one workspace.",
  icons: {
    icon: "/vilar-mark.svg",
  },
  openGraph: {
    title: "Vilar | Property operations",
    description:
      "Access, resident services, turnovers, and portfolio control for modern property teams.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
