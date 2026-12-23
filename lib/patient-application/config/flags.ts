import type { Derived, FlagDefinition } from "../types";
import { isDrawn, isEmpty } from "../validators";
import { keptPrivate } from "./section-15";
import { medicationConflict } from "./section-19";
import { severityMissing } from "./section-20";
import { confidential } from "./section-21";
import { pendingVerification } from "./section-32";
import { all, any, anyYes, entries, has, isNoOrUnsure, isYes, not } from "./shared";
import { contactSupplied } from "./section-07";
import { needsMobilityHelp } from "./section-08";
import { SETTINGS } from "./settings";

const CM_PER_INCH = 2.54;
const KG_PER_POUND = 0.45359237;
const outside = (value: number, [low, high]: readonly number[]) => value < low || value > high;

const implausibleHeight: Derived = (get) => {
  const n = (id: string) => Number(get(id) ?? 0);
  const cm = get("s01.heightUnit") === "cm" ? n("s01.heightCm") : (n("s01.heightFt") * 12 + n("s01.heightIn")) * CM_PER_INCH;
  return cm > 0 && outside(cm, SETTINGS.plausible.heightCm);
};
const implausibleWeight: Derived = (get) => {
  const kg = Number(get("s01.weight") ?? 0) * (get("s01.weightUnit") === "kg" ? 1 : KG_PER_POUND);
  return kg > 0 && outside(kg, SETTINGS.plausible.weightKg);
};
const unsupportedLanguage: Derived = (get) => {
  const language = get("s01.language");
  return typeof language === "string" && language.trim() !== "" && !SETTINGS.supportedLanguages.includes(language.trim().toLowerCase());
};

/** T04: a medication without a usable dose. Nothing is filled in for the patient. */
const unknownDose: Derived = (get) =>
  entries(get("s19.medications")).some((m) => {
    const dose = String(m["row.dose"] ?? "").trim();
    return String(m["row.name"] ?? "").trim() !== "" && (dose === "" || /unknown|unsure|not sure|don.?t know|^\?+$/i.test(dose));
  });
/** 20.02. Every severe entry counts, because an entry doesn't say which kind of reaction it was. */
const severeReaction: Derived = (get) =>
  get("s20.anaphylaxis") === "yes" || entries(get("s20.allergies")).some((a) => a["row.severity"] === "severe");
const earlierTreatment = (test: (treatment: ReturnType<typeof entries>[number]) => boolean): Derived => (get) => entries(get("s23.treatments")).some(test);

const sameName = (a: unknown, b: unknown) => String(a).trim().toLowerCase().replace(/\s+/g, " ") === String(b).trim().toLowerCase().replace(/\s+/g, " ");
const signatureDiffers: Derived = (get) => {
  const [signature, name] = [get("s32.signature"), get("s32.patientName")];
  return signature !== undefined && name !== undefined && !isDrawn(signature) && !sameName(signature, name);
};

/** G10: a safety question left blank goes to a clinician. It never blocks, and blank is never read as No. */
const leftBlank = (...ids: string[]): Derived => (get) => ids.some((id) => isEmpty(get(id)));
const followUp = (section: string, topic: string, when: Derived): FlagDefinition => ({
  id: `${section}-blank`, rules: ["G10"], type: "clarification", queue: "clinician", when,
  message: `${topic}: at least one safety question was left blank. Ask the patient; do not read a blank as No.`,
});
/** 18.04: diabetes chosen in section 16 answers the question. */
const diabetesBlank: Derived = (get) => {
  const endocrine = get("s16.endocrine");
  return isEmpty(get("s18.diabetes")) && !(Array.isArray(endocrine) && (endocrine as unknown[]).includes("diabetes"));
};

const GENERAL_HISTORY = ["cardiovascular", "circulatory", "pulmonary", "gastrointestinal", "liver", "kidney", "endocrine", "hematological", "immune", "mental"].map((g) => `s16.${g}`);
const anyGeneralHistory = any(...GENERAL_HISTORY.map((answered) => ({ answered })), isYes("s16.hasOther"), isYes("s16.neurological"));

/**
 * Internal review flags (G09). SERVER ONLY: do not import this file, directly or indirectly, from a client component,
 * because its contents would then be downloaded by patients. tests/patient-application/boundaries.test.ts checks this.
 */
export const FLAG_DEFINITIONS: FlagDefinition[] = [
  { id: "01.03", rules: ["01.03"], type: "task", queue: "staff", when: { derived: "isMinor" }, message: "Patient is a minor: verify the guardian’s identity and authority." },
  { id: "01.06-height", rules: ["01.06"], type: "clarification", queue: "advocate", when: implausibleHeight, message: "Clarify the patient’s height." },
  { id: "01.06-weight", rules: ["01.06"], type: "clarification", queue: "advocate", when: implausibleWeight, message: "Clarify the patient’s weight." },
  { id: "01.07", rules: ["01.07"], type: "coordination", queue: "staff", when: unsupportedLanguage, message: "Coordinate an interpreter or a contact who speaks the preferred language." },
  { id: "02.02", rules: ["02.02"], type: "task", queue: "staff", when: { eq: ["s02.previousPatient", "yes"] }, message: "Match the existing patient record; do not create a duplicate." },
  { id: "02.04", rules: ["02.04"], type: "coordination", queue: "advocate", when: { all: [{ eq: ["s02.travel", "no"] }, { derived: "clinicUnavailable" }] }, message: "Logistics review: discuss options with the patient." },
  { id: "03.02", rules: ["03.02"], type: "clarification", queue: "advocate", when: { includes: ["s03.reasons", "unsure", "other-chronic"] }, message: "Clarify the reason for seeking treatment; physician to review." },
  { id: "04.03", rules: ["04.03"], type: "review", queue: "clinician", when: { eq: ["s04.surgery", "yes"] }, message: "Surgery has been recommended." },
  { id: "05.02", rules: ["05.02"], type: "task", queue: "advocate", when: { includes: ["s05.records", "no", "unsure"] }, message: "Help the patient obtain medical records." },
  { id: "06.01", rules: ["06.01"], type: "task", queue: "staff", when: { answered: "s06.name" }, message: "Verify the representative’s permission before care proceeds." },
  { id: "06.02", rules: ["06.02"], type: "task", queue: "staff", when: { includes: ["s06.authority", "no", "unsure"] }, message: "Authority not confirmed: do not accept a representative signature until verified." },
  { id: "07.01", rules: ["07.01"], type: "task", queue: "advocate", when: { not: contactSupplied }, message: "No emergency contact given: follow up." },
  { id: "08.01", rules: ["08.01"], type: "coordination", queue: "staff", when: needsMobilityHelp, message: "Coordinate accessibility for the visit." },
  { id: "08.02", rules: ["08.02"], type: "coordination", queue: "staff", when: { any: [{ eq: ["s08.interpreter", "yes"] }, { eq: ["s08.needs", "yes"] }] }, message: "Plan an interpreter or accommodation." },
  { id: "10.03", rules: ["10.03"], type: "review", queue: "clinician", when: any({ answered: "s10.symptoms" }, has("s10.course", "progressive")), message: "Neurological symptoms or a progressive condition: physician review." },
  { id: "11.02", rules: ["11.02"], type: "review", queue: "clinician", when: isYes("s11.flare"), message: "Current autoimmune or inflammatory flare-up." },
  { id: "11.04", rules: ["11.04", "28.02"], type: "task", queue: "advocate", when: isNoOrUnsure("s11.labs"), message: "Autoimmune or inflammatory lab results are not available: offer help with records." },
  { id: "15.01", rules: ["15.01"], type: "private-discussion", queue: "clinician", when: keptPrivate, message: "Arrange a private physician conversation about sexual or hormonal health." },
  { id: "16.02", rules: ["16.02"], type: "review", queue: "clinician", when: anyGeneralHistory, message: "Medical conditions reported in the general history." },
  { id: "16.04", rules: ["16.04"], type: "review", queue: "clinician", when: any(has("s16.cardiovascular", "heart-disease", "heart-attack", "arrhythmia", "heart-failure"), has("s16.circulatory", "blood-clots", "dvt", "pulmonary-embolism"), has("s16.hematological", "bleeding-disorders", "clotting-disorders", "low-platelet-count"), has("s16.immune", "immune-deficiency")), message: "Clotting, bleeding, heart or immune history: a physician decides its relevance." },
  { id: "16-blank", rules: ["G10"], type: "clarification", queue: "clinician", when: all(...GENERAL_HISTORY.map((answered) => not({ answered })), not(any(isYes("s16.hasOther"), isYes("s16.neurological")))), message: "No condition chosen in the general history: confirm that none apply." },
  { id: "17.02", rules: ["17.02"], type: "review", queue: "clinician", when: any(has("s17.ever", "unsure"), all(isYes("s17.ever"), any(has("s17.current", "yes", "unsure"), not(isYes("s17.remission"))))), message: "Cancer status needs physician review and records clarification." },
  { id: "17.03", rules: ["17.03", "28.02"], type: "task", queue: "advocate", when: isNoOrUnsure("s17.records"), message: "Oncology records are not available: offer help with records." },
  { id: "18.03", rules: ["18.03"], type: "review", queue: "clinician", when: anyYes("s18.complications", "s18.wounds"), message: "Diabetic complication or non-healing wound." },
  { id: "19.01", rules: ["19.01"], type: "clarification", queue: "clinician", when: unknownDose, message: "A medication dose is unknown or missing: clarify with the patient." },
  { id: "19.03", rules: ["19.03"], type: "review", queue: "clinician", when: any(has("s19.classes", "blood-thinners-or-anticoagulants", "antiplatelet-medications", "immunosuppressants", "biologic-medications"), anyYes("s11.immunosuppressive", "s11.biologic", "s21.immuneMedication")), message: "Blood thinner, antiplatelet or immune-suppressing medication. Do not tell the patient to stop it." },
  { id: "19.04", rules: ["19.04"], type: "clarification", queue: "clinician", when: medicationConflict, message: "Patient reports no medication here, but another answer mentions one." },
  { id: "19-blank", rules: ["G10"], type: "clarification", queue: "clinician", when: leftBlank("s19.taking", "s19.classes"), message: "Medication question or screening list left blank: confirm what the patient takes and that no listed type applies." },
  followUp("17", "Cancer history", leftBlank("s17.ever")),
  followUp("18", "Diabetes", diabetesBlank),
  followUp("20", "Allergies and reactions", leftBlank("s20.medication", "s20.food", "s20.latex", "s20.localAnesthetic", "s20.anesthesia", "s20.injectable", "s20.vaccine", "s20.anaphylaxis")),
  followUp("21", "Infections and immune health", leftBlank("s21.active", "s21.fever", "s21.antibiotics", "s21.recurring", "s21.hepatitis", "s21.hiv", "s21.wounds", "s21.hospitalized", "s21.transplant", "s21.immuneMedication")),
  followUp("22", "Surgery, implants and anesthesia", leftBlank("s22.any", "s22.pacemaker", "s22.joint", "s22.spinal", "s22.anesthesia", "s22.upcoming")),
  followUp("24", "CONFIDENTIAL: pregnancy, breastfeeding and fertility treatment", leftBlank("s24.pregnant", "s24.breastfeeding", "s24.fertility")),
  { id: "20.02", rules: ["20.02"], type: "priority", queue: "clinician", when: severeReaction, message: "Anaphylaxis or a severe reaction: priority clinical clarification." },
  { id: "20.02-severity", rules: ["20.02", "G10"], type: "clarification", queue: "clinician", when: severityMissing, message: "An allergy or reaction was reported without its severity: ask the patient whether it was severe." },
  { id: "21.01", rules: ["21.01"], type: "review", queue: "clinician", when: anyYes("s21.active", "s21.fever", "s21.antibiotics", "s21.recurring"), message: "Current, recent or recurring infection: clinician follow-up." },
  { id: "21.02", rules: ["21.02"], type: "review", queue: "clinician", when: confidential, message: "CONFIDENTIAL: hepatitis, HIV, transplant or immune-suppressing medication." },
  { id: "21.03", rules: ["21.03"], type: "review", queue: "clinician", when: anyYes("s21.wounds", "s21.hospitalized"), message: "Wound, skin infection or hospitalization due to infection." },
  { id: "22.02", rules: ["22.02"], type: "review", queue: "clinician", when: anyYes("s22.pacemaker", "s22.joint", "s22.spinal"), message: "Implanted device or hardware." },
  { id: "22.03", rules: ["22.03"], type: "coordination", queue: "clinician", when: anyYes("s22.anesthesia", "s22.upcoming"), message: "Anesthesia complication or upcoming surgery: clinician coordination." },
  { id: "23.02-complications", rules: ["23.02"], type: "review", queue: "clinician", when: earlierTreatment((t) => t["row.adverse"] === "yes"), message: "Complications after an earlier regenerative treatment." },
  { id: "23.02-records", rules: ["23.02", "28.02"], type: "task", queue: "advocate", when: earlierTreatment((t) => t["row.records"] === "no" || t["row.records"] === "unsure"), message: "Earlier treatment records are not available: offer help with records." },
  { id: "24.02", rules: ["24.02"], type: "review", queue: "clinician", when: anyYes("s24.pregnant", "s24.breastfeeding", "s24.fertility"), message: "CONFIDENTIAL: pregnancy, breastfeeding or fertility treatment." },
  { id: "26.01", rules: ["26.01"], type: "review", queue: "clinician", when: isYes("s26.abnormal"), message: "Abnormal screening finding." },
  { id: "28.02", rules: ["28.02"], type: "task", queue: "advocate", when: { answered: "s28.unavailable" }, message: "Medical records are missing or help was requested: collect them with the patient." },
  { id: "28.03", rules: ["28.03"], type: "task", queue: "advocate", when: has("s28.unavailable", "assistance"), message: "A separate, approved records release may be needed. The application is not a release." },
  { id: "29.01", rules: ["29.01"], type: "coordination", queue: "advocate", when: anyYes("s29.scheduling", "s29.companion"), message: "Scheduling limits or a companion to plan for." },
  { id: "29.02-travel", rules: ["29.02"], type: "coordination", queue: "advocate", when: isYes("s29.travel"), message: "Travel assistance requested." },
  { id: "29.02-payment", rules: ["29.02"], type: "coordination", queue: "advocate", when: anyYes("s29.payment", "s29.financing"), message: "Payment or financing information requested. This is not treatment approval." },
  { id: "30.01", rules: ["30.01"], type: "task", queue: "advocate", when: any(...["s29.concerns", "s30.anything", "s30.questions", "s30.regenerative"].map((answered) => ({ answered }))), message: "The patient left questions or comments: read and reply." },
  { id: "32.02", rules: ["32.02"], type: "task", queue: "staff", when: pendingVerification, message: "Pending staff verification: no signature was accepted, and this does not count as submitted." },
  { id: "32.01-name", rules: ["32.01"], type: "clarification", queue: "staff", when: signatureDiffers, message: "The typed signature differs from the patient’s full legal name." },
];
