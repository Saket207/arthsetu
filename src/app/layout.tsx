import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Libre_Caslon_Condensed, Sometype_Mono } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { CATALOG_VERSION } from "@/lib/catalog";
import { siteUrl } from "@/lib/server/env";
import "./globals.css";

const sans = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const serif = Libre_Caslon_Condensed({ variable: "--font-caslon", subsets: ["latin"], style: ["normal", "italic"], adjustFontFallback: false });
const mono = Sometype_Mono({ variable: "--font-sometype", subsets: ["latin"], preload: false }); // only for numbers

const NAV = [
  { href: "/#method", label: "How it works" },
  { href: "/#report", label: "The report" },
  { href: "/#prices", label: "Prices" },
  { href: "/#questions", label: "Questions" },
];

const REPO_URL = "https://github.com/Saket207/arthsetu";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Arthsetu: stop paying too much for AI",
    template: "%s | Arthsetu",
  },
  description:
    "Tell us how your company uses AI (LLMs). Arthsetu compares AI models from six providers and shows how much you could save each month.",
  openGraph: { type: "website", siteName: "Arthsetu" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f6f1e6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <div className="progress" aria-hidden="true" />
        <header className="wrap relative z-10 flex items-center justify-between gap-4 py-5">
          <Link href="/" className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <Logo size={40} />
            Arthsetu
          </Link>
          <nav aria-label="Main" className="nav">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>{n.label}</Link>
            ))}
          </nav>
          <Link href="/#estimate" className="btn btn-small">Find my savings</Link>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="footer">
          <div className="stripes" aria-hidden="true" />
          <div className="wrap flex flex-col gap-3 py-8 sm:flex-row sm:justify-between">
            <p className="max-w-xl">
              Prices come from the official page of each AI company (price list: {CATALOG_VERSION}).{" "}
              <a className="underline hover:text-white" href={`${REPO_URL}/blob/main/PRICING_SOURCES.md`}>
                See all sources
              </a>
              .
            </p>
            <p>Arthsetu is a free tool by Meterline, a fictional company.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
