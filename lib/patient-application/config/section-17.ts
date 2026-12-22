import type { Section } from "../types";
import { APPROXIMATE, files, isNoOrUnsure, isYes, list, multi, other, recordsHelp, text, yesNo } from "./shared";

const had = isYes("s17.ever");

export const section17: Section = {
  number: "17",
  title: "Cancer History",
  step: 5,
  rules: ["17.01"],
  fields: [
    yesNo("s17.ever", "Have you ever been diagnosed with cancer?", ["17.01", "17.02"]),
    text("s17.type", "Type of cancer", ["17.01"], { half: true, showIf: had }),
    text("s17.date", "Date of diagnosis", ["17.01"], { half: true, help: APPROXIMATE, showIf: had }),
    text("s17.stage", "Stage, if known", ["17.01"], { showIf: had }),
    multi("s17.treatment", "Treatment received", ["17.01", "G05"], [...list("Surgery", "Chemotherapy", "Radiation", "Immunotherapy"), other("Other")], { showIf: had }),
    yesNo("s17.current", "Currently receiving treatment?", ["17.01", "17.02"], { showIf: had }),
    yesNo("s17.remission", "Currently in remission?", ["17.01", "17.02"], { showIf: had }),
    text("s17.evaluation", "Most recent oncology evaluation", ["17.01"], { help: APPROXIMATE, showIf: had }),
    yesNo("s17.records", "Are oncology records available?", ["17.03"], { showIf: had, notes: [recordsHelp(isNoOrUnsure("s17.records"))] }),
    files("s17.recordFiles", "Oncology records (optional)", ["17.03"], { showIf: isYes("s17.records") }),
  ],
};
