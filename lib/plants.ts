import type { CareLevel, LightNeed, PlantType, WaterNeed } from "@/lib/types";

/**
 * Display vocabulary for the plant catalogue. Kept in one place so the shop
 * filters, product detail, and the admin form can never drift apart.
 */

export const PLANT_TYPE_LABEL: Record<PlantType, string> = {
  indoor: "Indoor",
  outdoor: "Outdoor",
  succulent: "Succulent & cacti",
  flowering: "Flowering",
  herb: "Herb & edible",
  aquatic: "Aquatic",
  bonsai: "Bonsai",
  seed: "Seeds & bulbs",
  supply: "Pots & care",
};

export const LIGHT_LABEL: Record<LightNeed, string> = {
  low: "Low light",
  medium: "Medium light",
  bright_indirect: "Bright indirect",
  full_sun: "Full sun",
};

export const WATER_LABEL: Record<WaterNeed, string> = {
  low: "Water rarely",
  medium: "Water weekly",
  high: "Keep moist",
};

export const CARE_LABEL: Record<CareLevel, string> = {
  easy: "Easy care",
  moderate: "Some care",
  expert: "For experts",
};

/** How often each water level roughly translates to, for the care panel. */
export const WATER_CADENCE: Record<WaterNeed, string> = {
  low: "Every 2–3 weeks — let the soil dry out fully",
  medium: "About once a week when the top inch is dry",
  high: "Every 2–3 days — soil should stay evenly damp",
};

export const LIGHT_DETAIL: Record<LightNeed, string> = {
  low: "Happy in a shaded corner or north-facing room",
  medium: "A few feet from a window suits it well",
  bright_indirect: "Near a bright window, out of direct rays",
  full_sun: "Six or more hours of direct sun a day",
};

export const CARE_DETAIL: Record<CareLevel, string> = {
  easy: "Forgiving of missed waterings — good first plant",
  moderate: "Wants a routine but not fussy",
  expert: "Particular about light and humidity",
};

/** Facet ordering for the shop sidebar. */
export const PLANT_TYPE_OPTIONS: PlantType[] = [
  "indoor",
  "outdoor",
  "succulent",
  "herb",
  "flowering",
  "bonsai",
  "aquatic",
  "seed",
  "supply",
];
export const LIGHT_OPTIONS: LightNeed[] = ["low", "medium", "bright_indirect", "full_sun"];
export const WATER_OPTIONS: WaterNeed[] = ["low", "medium", "high"];
export const CARE_OPTIONS: CareLevel[] = ["easy", "moderate", "expert"];

/** Rough conversion for shoppers who think in feet rather than centimetres. */
export function formatMatureHeight(cm: number): string {
  if (cm <= 0) return "";
  if (cm < 100) return `${cm} cm tall`;
  return `${(cm / 100).toFixed(cm % 100 === 0 ? 0 : 1)} m tall`;
}
