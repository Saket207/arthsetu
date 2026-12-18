/**
 * Every name the user sees for tasks, quality levels, tiers and savings, in plain words.
 * Change the wording here and it changes everywhere: form, report, charts and emails.
 */
import type { Tier } from "./catalog";
import type { Lever } from "./engine";
import type { Quality, SpendBand, TaskType } from "./schemas";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chatting with people",
  classification: "Sorting or tagging",
  summarisation: "Making text shorter",
  code: "Writing code",
  rag: "Answering from documents",
  agentic: "AI agent (many steps)",
};

/** The same names for use inside a sentence. */
export const TASK_IN_SENTENCE: Record<TaskType, string> = {
  chat: "chatting with people",
  classification: "sorting and tagging",
  summarisation: "making text shorter",
  code: "writing code",
  rag: "answering from documents",
  agentic: "work with many steps",
};

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Top quality only",
  good_enough: "Good quality is fine",
  cheapest: "Cheapest that works",
};

export const TIER_LABELS: Record<Tier, string> = {
  frontier: "Top",
  strong: "Good",
  adequate: "Basic",
  unsuitable: "Too weak",
};

export const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Use a cheaper AI model",
  routing: "Send easy work to a small model",
  caching: "Pay less for repeated text",
  batch: "Run non-urgent work later",
};

/** What each way to save means, for someone who has never heard of it. */
export const LEVER_EXPLAINED: Record<Lever, string> = {
  downgrade: "Many jobs use a model that is stronger than they need. We find the cheapest one that is still good enough.",
  routing: "Easy questions can go to a small, cheap model. Hard questions stay with the strong one.",
  caching: "If you send the same instructions every time, you should not pay the full price every time.",
  batch: "If nobody is waiting for the answer, most AI companies charge about half the price.",
};

/** Short versions for table headings. */
export const LEVER_SHORT_LABELS: Record<Lever, string> = {
  downgrade: "Cheaper model",
  routing: "Small model for easy work",
  caching: "Repeated text",
  batch: "Run later",
};

export const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  under_1k: "Under $1,000 a month",
  "1k_10k": "$1,000 to $10,000 a month",
  "10k_50k": "$10,000 to $50,000 a month",
  "50k_plus": "Over $50,000 a month",
};
