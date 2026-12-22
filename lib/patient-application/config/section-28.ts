import type { Section } from "../types";
import { files, has, isYes, list, multi, other } from "./shared";

const DOCUMENTS = [
  ...list(
    "Physician consultation notes", "Official diagnosis documentation", "Recent laboratory results", "MRI reports", "CT scan reports", "X-ray reports",
    "Diagnostic imaging files", "Surgical reports", "Hospital discharge summaries", "Current medication list",
    "Previous regenerative treatment records", "Specialist evaluations",
  ),
  other("Other supporting medical documentation"),
];

/** Always offered and never required: missing records don't stop an application (28.02, T06). */
export const section28: Section = {
  number: "28",
  title: "Medical Record Uploads",
  step: 9,
  rules: ["28.01", "28.02"],
  intro: "Uploading records is optional. You can send your application without them.",
  fields: [
    multi("s28.documents", "Relevant medical documents", ["28.01", "G05"], DOCUMENTS, {
      help: "Select each kind of document you would like to upload now.",
      notes: [{ when: isYes("s05.records"), text: "You told us earlier that records are available. You can add them here." }],
    }),
    ...DOCUMENTS.map((d) => files(`s28.files.${d.value}`, d.label, ["28.01"], { showIf: has("s28.documents", d.value) })),
    multi("s28.unavailable", "If records are unavailable", ["28.02", "28.03"], [
      { value: "assistance", label: "I need assistance obtaining my medical records." },
      { value: "discuss-with-advocate", label: "I would prefer to discuss the required documentation with my Patient Advocate." },
      { value: "none-available", label: "I do not currently have supporting medical records." },
    ]),
  ],
};
