import type { Condition, Section } from "../types";
import { allAcknowledged } from "./section-31";
import { all, any, has, not, text } from "./shared";

/** Someone other than the patient may be signing. "Unsure" is never treated as No (G04). */
const representative = any({ derived: "isMinor" }, has("s01.representative", "yes", "unsure"));
const verified: Condition = { derived: "authorityVerified" };

/** 32.02: the application can be sent, but no signature is accepted and it does not count as submitted. */
export const pendingVerification = all(representative, not(verified));

const maySign = all(allAcknowledged, not(pendingVerification));

export const section32: Section = {
  number: "32",
  title: "Authorization & Electronic Signature",
  step: 10,
  rules: ["32.01", "32.02"],
  // The PDF also names a separate records release form. It stays hidden until the clinic supplies it (OPEN_QUESTIONS.md, 16).
  fields: [
    text("s32.patientName", "Patient full legal name", ["32.01"], {
      required: true,
      requiredMessage: "Enter the patient’s full legal name.",
      notes: [
        {
          when: all(pendingVerification, not(has("s01.representative", "unsure"))),
          text: "Pending staff verification. A signature can’t be accepted until our staff confirm the authority of the parent, guardian or representative. You can send this application now, but it will not count as submitted until then.",
        },
        {
          when: all(pendingVerification, has("s01.representative", "unsure")),
          text: "You were unsure whether you are completing this for someone else, so a signature can’t be accepted yet. If you are the patient, change that answer to No.",
          link: "01",
        },
        { when: all(not(pendingVerification), not(allAcknowledged)), text: "The signature appears here once every acknowledgment above is ticked." },
      ],
    }),
    // Section 06 already asks for both. They are repeated beside the signature only once staff have verified the representative.
    text("s32.representativeName", "Authorized representative name, if applicable", ["32.02"], {
      half: true, required: true, requiredMessage: "Enter the representative’s full legal name.", showIf: all(representative, verified),
    }),
    text("s32.relationship", "Relationship to patient", ["32.02"], {
      half: true, required: true, requiredMessage: "Enter the relationship to the patient.", showIf: all(representative, verified),
    }),
    {
      id: "s32.signature",
      label: "Electronic signature",
      type: "signature",
      rules: ["32.01", "32.02"],
      required: true,
      requiredMessage: "Add your signature: type your full legal name, or draw it.",
      showIf: maySign,
    },
    { id: "s32.date", label: "Date signed", type: "date", rules: ["32.01"], auto: "today", showIf: maySign },
  ],
};
