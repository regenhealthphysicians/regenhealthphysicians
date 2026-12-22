import type { Condition } from "../types";
import { any, has, isYes } from "./shared";

/** Which concerns open sections 09–15. Kept here because questions elsewhere also need to know which sections apply. */
const reason = (...values: string[]): Condition => has("s03.reasons", ...values);

const orthopedic = reason("joint-orthopedic", "chronic-pain", "sports-injuries", "injury-recovery", "post-surgical-recovery");

/** An autoimmune or chronic inflammatory diagnosis given outside section 11, so section 11 doesn't ask for it again. */
export const inflammatoryDiagnosisElsewhere = any(
  has("s09.diagnoses", "rheumatoid-arthritis"),
  has("s16.immune", "autoimmune-disorders"),
  has("s16.gastrointestinal", "inflammatory-bowel-disease"),
);

export const OPENS = {
  "09": orthopedic,
  "10": any(reason("neurological"), isYes("s16.neurological")),
  "11": any(reason("autoimmune", "chronic-inflammatory"), inflammatoryDiagnosisElsewhere),
  "12": any(reason("longevity", "physical-performance", "chronic-fatigue"), has("s03.interests", "longevity-programs")),
  "13": reason("hair-restoration"),
  "14": reason("skin-aesthetics"),
  "15": reason("hormonal-health", "sexual-wellness"),
} satisfies Record<string, Condition>;

export const choseNeurological = reason("neurological");
