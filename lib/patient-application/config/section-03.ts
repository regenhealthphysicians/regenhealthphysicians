import type { Section } from "../types";

/** 03 Reason for Seeking Treatment. Drives the routing rules 09.00–15.00. */
export const section03: Section = {
  number: "03",
  title: "Reason for Seeking Treatment",
  step: 2,
  rules: ["03.01"],
  reminder: {
    when: { not: { answered: "s03.reasons" } },
    title: "Continue without choosing a concern?",
    message: "Your areas of concern decide which questions we ask next. You can continue without choosing one.",
    stay: "Choose a concern",
    leave: "Continue without choosing",
    focus: "s03.reasons",
  },
  fields: [
    {
      id: "s03.reasons",
      label: "Primary areas of concern",
      help: "Select all that apply.",
      type: "multi",
      rules: ["03.01", "03.02", "ROUTE.1", "ROUTE.2", "ROUTE.3"],
      options: [
        { value: "joint-orthopedic", label: "Joint and orthopedic conditions" },
        { value: "chronic-pain", label: "Chronic pain" },
        { value: "sports-injuries", label: "Sports injuries" },
        { value: "injury-recovery", label: "Injury recovery" },
        { value: "post-surgical-recovery", label: "Post-surgical recovery" },
        { value: "autoimmune", label: "Autoimmune conditions" },
        { value: "neurological", label: "Neurological conditions" },
        { value: "chronic-inflammatory", label: "Chronic inflammatory conditions" },
        { value: "longevity", label: "Longevity and healthy aging" },
        { value: "physical-performance", label: "Physical performance" },
        { value: "chronic-fatigue", label: "Chronic fatigue" },
        { value: "hair-restoration", label: "Hair restoration" },
        { value: "skin-aesthetics", label: "Skin health and aesthetics" },
        { value: "hormonal-health", label: "Hormonal health" },
        { value: "sexual-wellness", label: "Sexual wellness" },
        // Not kind "other": rule 03.02 collects the detail in section 04 instead of a description box.
        { value: "other-chronic", label: "Other chronic health conditions" },
        { value: "unsure", label: "Unsure - seeking physician guidance", kind: "unsure" },
      ],
    },
    {
      id: "s03.interests",
      label: "Treatment interests",
      type: "multi",
      rules: ["03.01", "12.00"],
      options: [
        { value: "stem-cell", label: "Stem cell therapy" },
        { value: "muse-cell", label: "MUSE cell therapy" },
        { value: "exosome", label: "Exosome therapy" },
        { value: "prp", label: "Platelet-rich plasma (PRP)" },
        { value: "peptide", label: "Peptide therapy" },
        { value: "regenerative-programs", label: "Comprehensive regenerative medicine programs" },
        { value: "longevity-programs", label: "Longevity programs" },
        { value: "wellness-memberships", label: "Wellness memberships" },
        { value: "unsure", label: "Unsure - prefer a physician recommendation", kind: "unsure" },
      ],
    },
  ],
};
