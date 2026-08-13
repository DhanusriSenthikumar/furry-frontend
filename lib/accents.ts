/**
 * The store runs two catalogue lines that need to feel distinct: amber for pet
 * supplies, emerald for plants. Shared filter components take an `accent` and
 * look their classes up here — Tailwind only sees complete literal strings, so
 * these must stay spelled out rather than built by interpolation.
 */
export type Accent = "amber" | "emerald";

type AccentClasses = {
  /** Text/link colour for the accent. */
  text: string;
  /** Focus ring + border for text inputs and selects. */
  focus: string;
  /** Hover treatment for outline buttons. */
  outlineHover: string;
  /** Checkbox tint. */
  checkbox: string;
  /** Background for a highlighted list row. */
  highlight: string;
  /** Solid filled control (active chip, primary button). */
  solid: string;
  /** Unselected chip. */
  chip: string;
  /** Solid call-to-action button, with its hover state. */
  button: string;
  /** Tinted surface — scope selects, applied-filter pills, marketplace strips. */
  soft: string;
  /** Border colour for a checked facet box. */
  checked: string;
  /** Solid fill for a small count badge sitting on a light surface. */
  badge: string;
};

export const ACCENTS: Record<Accent, AccentClasses> = {
  amber: {
    text: "text-amber-700 dark:text-amber-400",
    focus: "focus:border-amber-500 focus:ring-amber-500/20",
    outlineHover: "hover:border-amber-500 hover:text-amber-700 dark:hover:text-amber-400",
    checkbox: "accent-amber-600",
    highlight: "bg-amber-50 dark:bg-amber-950/30",
    solid: "border-amber-600 bg-amber-600 text-white shadow-sm",
    chip: "border-zinc-200 bg-white text-zinc-700 hover:border-amber-300 hover:text-amber-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-amber-900/50 dark:hover:text-amber-400",
    button: "bg-amber-600 text-white hover:bg-amber-700",
    soft: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200",
    checked: "border-amber-600 bg-amber-600 text-white",
    badge: "bg-amber-600",
  },
  emerald: {
    text: "text-emerald-700 dark:text-emerald-400",
    focus: "focus:border-emerald-500 focus:ring-emerald-500/20",
    outlineHover: "hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400",
    checkbox: "accent-emerald-600",
    highlight: "bg-emerald-50 dark:bg-emerald-950/30",
    solid: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
    chip: "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-900/50 dark:hover:text-emerald-400",
    button: "bg-emerald-600 text-white hover:bg-emerald-700",
    soft: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300",
    checked: "border-emerald-600 bg-emerald-600 text-white",
    badge: "bg-emerald-600",
  },
};
