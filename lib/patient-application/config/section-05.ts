import type { Section } from "../types";
import { anyYes, APPROXIMATE, isNoOrUnsure, isYes, recordsHelp, tel, text, yesNo } from "./shared";

/** 05 Current Healthcare Providers. Rule 05.01 replaces the PDF's separate blocks with one entry per clinician. */
export const section05: Section = {
  number: "05",
  title: "Current Healthcare Providers",
  step: 3,
  rules: [],
  fields: [
    yesNo("s05.hasPrimary", "Do you have a primary care physician?", ["05.01"], { source: "default" }),
    yesNo("s05.hasSpecialist", "Do you have a treating specialist?", ["05.01"], { source: "default" }),
    yesNo("s05.hasOther", "Are you under the care of other medical specialists?", ["05.01"]),
    {
      id: "s05.providers",
      label: "Your healthcare providers",
      help: "Add one entry for each provider.",
      type: "rows",
      source: "rules",
      rowLabel: "Provider",
      rules: ["05.01"],
      showIf: anyYes("s05.hasPrimary", "s05.hasSpecialist", "s05.hasOther"),
      row: [
        {
          id: "row.role", label: "Type of provider", type: "choice", rules: ["05.01"], source: "default",
          options: [
            { value: "primary", label: "Primary care physician" },
            { value: "specialist", label: "Treating specialist" },
            { value: "other-specialist", label: "Other medical specialist" },
          ],
        },
        text("row.name", "Name", ["05.01"], {
          half: true,
          labelWhen: [
            { when: { eq: ["row.role", "primary"] }, label: "Primary care physician name" },
            { when: { eq: ["row.role", "specialist"] }, label: "Treating specialist name" },
          ],
        }),
        text("row.specialty", "Medical specialty", ["05.01"], { half: true }),
        text("row.facility", "Practice or facility name", ["05.01"], { half: true }),
        tel("row.phone", "Telephone number", ["05.01"], { half: true }),
        text("row.lastEvaluation", "Date of most recent medical evaluation", ["05.01"], { help: APPROXIMATE }),
      ],
    },
    yesNo("s05.records", "Are relevant medical records available?", ["05.02"], {
      notes: [
        { when: isYes("s05.records"), text: "You can upload them under “Medical Record Uploads”, near the end." },
        recordsHelp(isNoOrUnsure("s05.records")),
      ],
    }),
  ],
};
