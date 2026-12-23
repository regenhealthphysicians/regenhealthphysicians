import type { Field, Section } from "../types";
import { anyYes, APPROXIMATE, isYes, longtext, text, yesNo } from "./shared";

const reportedEarlier = anyYes("s09.surgery", "s11.hospitalized");

/** 22.02 */
const device = (id: string, label: string): Field[] => {
  const extra = { source: "rules" as const, group: label.replace("?", ""), half: true, showIf: isYes(id) };
  return [
    yesNo(id, label, ["22.02"]),
    text(`${id}.type`, "Device type and location", ["22.02"], extra),
    text(`${id}.date`, "Date, if known", ["22.02"], { ...extra, help: APPROXIMATE }),
  ];
};

export const section22: Section = {
  number: "22",
  title: "Surgical & Hospitalization History",
  step: 7,
  rules: ["22.01"],
  fields: [
    yesNo("s22.any", "Have you had any surgery or significant hospitalization?", ["22.01"], {
      source: "default",
      notes: [
        { when: reportedEarlier, text: "You told us about a surgery or hospital stay earlier. Please add it to the list below." },
        { when: isYes("s14.surgery"), text: "You already told us about cosmetic surgery under “Skin Health & Aesthetics”. You don’t need to add it here again.", link: "14" },
        { when: isYes("s13.transplant"), text: "You already told us about a hair transplant under “Hair Restoration”. You don’t need to add it here again.", link: "13" },
      ],
    }),
    {
      id: "s22.entries", label: "Your surgeries and hospitalizations", help: "Add one entry for each.", type: "rows", source: "rules", rowLabel: "Entry",
      rules: ["22.01", "09.04", "11.03"], showIf: anyYes("s22.any", "s09.surgery", "s11.hospitalized"),
      row: [
        text("row.reason", "Procedure or reason for hospitalization", ["22.01"]),
        text("row.date", "Date", ["22.01"], { half: true, help: APPROXIMATE }),
        text("row.facility", "Facility or hospital", ["22.01"], { half: true }),
        text("row.outcome", "Outcome", ["22.01"]),
        longtext("row.complications", "Complications", ["22.01"]),
        text("row.implants", "Implanted medical devices or hardware", ["22.01"]),
      ],
    },
    ...device("s22.pacemaker", "Pacemaker?"),
    ...device("s22.joint", "Artificial joint?"),
    ...device("s22.spinal", "Spinal hardware?"),
    yesNo("s22.anesthesia", "Complications from anesthesia?", ["22.03"]),
    longtext("s22.anesthesiaDetails", "Reaction and details", ["22.03"], { source: "rules", showIf: isYes("s22.anesthesia") }),
    yesNo("s22.upcoming", "Upcoming surgical procedures?", ["22.03"]),
    text("s22.upcomingProcedure", "Planned procedure", ["22.03"], { source: "rules", half: true, showIf: isYes("s22.upcoming") }),
    text("s22.upcomingDate", "Planned date", ["22.03"], { source: "rules", half: true, help: APPROXIMATE, showIf: isYes("s22.upcoming") }),
  ],
};
