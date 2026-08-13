import {
  BoxIcon,
  ChatIcon,
  GiftIcon,
  RepeatIcon,
  ReturnIcon,
  SparkleIcon,
  TagIcon,
  TrophyIcon,
  TruckIcon,
} from "@/components/icons";
import type { NotificationKind } from "@/lib/types";

/**
 * How each kind of notification presents itself.
 *
 * Colour does the scanning work: money coming back is emerald, something on its
 * way is sky, rewards are amber. Kept in one table so the bell panel and the
 * full feed page can never draw the same event two different ways.
 *
 * Tailwind only sees complete literal strings, so these stay spelled out rather
 * than assembled from parts.
 */
type Presentation = {
  Icon: (props: React.SVGProps<SVGSVGElement>) => React.ReactElement;
  /** Tint for the icon tile. */
  tone: string;
};

const PRESENTATION: Record<NotificationKind, Presentation> = {
  order: { Icon: BoxIcon, tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" },
  shipment: { Icon: TruckIcon, tone: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400" },
  return: { Icon: ReturnIcon, tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
  refund: { Icon: TagIcon, tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
  question: { Icon: ChatIcon, tone: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
  stock: { Icon: SparkleIcon, tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" },
  reward: { Icon: TrophyIcon, tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" },
  referral: { Icon: GiftIcon, tone: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400" },
  subscription: { Icon: RepeatIcon, tone: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400" },
  support: { Icon: ChatIcon, tone: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" },
  system: { Icon: SparkleIcon, tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" },
};

/** Falls back to `system` so an unrecognised kind still renders. */
export function presentationFor(kind: NotificationKind): Presentation {
  return PRESENTATION[kind] ?? PRESENTATION.system;
}
