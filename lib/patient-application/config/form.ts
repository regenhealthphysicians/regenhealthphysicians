import { compileForm } from "../engine";
import type { FormDefinition } from "../types";
import { ageOn } from "../validators";
import { SETTINGS } from "./settings";
import { entries } from "./shared";
import { section01 } from "./section-01";
import { section02 } from "./section-02";
import { section03 } from "./section-03";
import { section04 } from "./section-04";
import { section05 } from "./section-05";
import { section06 } from "./section-06";
import { section07 } from "./section-07";
import { section08 } from "./section-08";
import { section09 } from "./section-09";
import { section10 } from "./section-10";
import { section11 } from "./section-11";
import { section12 } from "./section-12";
import { section13 } from "./section-13";
import { section14 } from "./section-14";
import { section15 } from "./section-15";
import { section16 } from "./section-16";
import { section17 } from "./section-17";
import { section18 } from "./section-18";
import { section19 } from "./section-19";
import { section20, severityMissing } from "./section-20";
import { section21 } from "./section-21";
import { section22 } from "./section-22";
import { section23 } from "./section-23";
import { section24 } from "./section-24";
import { section25 } from "./section-25";
import { section26 } from "./section-26";
import { section27 } from "./section-27";
import { section28 } from "./section-28";
import { section29 } from "./section-29";
import { section30 } from "./section-30";
import { section31 } from "./section-31";
import { section32 } from "./section-32";

const STEPS: FormDefinition["steps"] = [
  { number: 1, title: "About you" },
  { number: 2, title: "Concerns and goals" },
  { number: 3, title: "Providers and support" },
  { number: 4, title: "Questions about your concerns" },
  { number: 5, title: "Medical history" },
  { number: 6, title: "Medications, allergies, infections" },
  { number: 7, title: "Surgery and past treatments" },
  { number: 8, title: "Lifestyle, screening, family" },
  { number: 9, title: "Records and planning" },
  { number: 10, title: "Review, acknowledgments, signature" },
];

export const FORM_DEFINITION: FormDefinition = {
  version: "0.5.3-preview",
  steps: STEPS,
  derived: {
    isMinor: (get, ctx) => {
      const dob = get("s01.dob");
      const age = typeof dob === "string" ? ageOn(dob, ctx.today) : null;
      return age !== null && age < SETTINGS.minorUnderAge;
    },
    /**
     * 32.02: always false, because only staff can verify a representative and there is no staff system yet. A "Yes" from the
     * representative is not verification. Connect this when the staff workflow exists.
     */
    authorityVerified: () => false,
    /** 01.04 */
    validZip: (get) => /^\d{5}(-\d{4})?$/.test(String(get("s01.postalCode") ?? "").trim()),
    severityMissing,
    /** 23.02 */
    treatmentRecords: (get) => entries(get("s23.treatments")).some((t) => t["row.records"] === "yes"),
    /** 02.03: the chosen clinic doesn't support the chosen consultation method. */
    clinicUnavailable: (get) => {
      const clinic = SETTINGS.clinics.find((c) => c.value === get("s02.clinic"));
      const method = get("s02.method");
      return clinic !== undefined && typeof method === "string" && !clinic.methods.includes(method);
    },
  },
  sections: [
    section01,
    section02,
    section03,
    section04,
    section05,
    section06,
    section07,
    section08,
    section09,
    section10,
    section11,
    section12,
    section13,
    section14,
    section15,
    section16,
    section17,
    section18,
    section19,
    section20,
    section21,
    section22,
    section23,
    section24,
    section25,
    section26,
    section27,
    section28,
    section29,
    section30,
    section31,
    section32,
  ],
};

export const PATIENT_FORM = compileForm(FORM_DEFINITION);
