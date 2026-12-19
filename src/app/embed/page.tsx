import type { Metadata } from "next";
import { MiniCalculator } from "./MiniCalculator";
import "./embed.css";

export const metadata: Metadata = { title: "AI cost calculator", robots: { index: false } };

/** The small calculator that public/widget.js shows inside other websites. */
export default function EmbedPage() {
  return <MiniCalculator />;
}
