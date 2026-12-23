import { describe, expect, it } from "vitest";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { buildSubmission, toggleOption } from "@/lib/patient-application/engine";
import { DISCUSS, type Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";
import { adult, change, errors, field, flags, notes, open, options, pdfLabels, shown } from "./helpers";

/** Wording and order copied from the Patient Application PDF, pages 9–13. */
const PDF: Record<string, string[]> = {
  "16": [
    "Cardiovascular", "Circulatory", "Pulmonary", "Gastrointestinal", "Liver", "Kidney", "Endocrine", "Hematological", "Immune", "Mental health",
    "Other significant medical conditions",
  ],
  "17": [
    "Have you ever been diagnosed with cancer?", "Type of cancer", "Date of diagnosis", "Stage, if known", "Treatment received",
    "Currently receiving treatment?", "Currently in remission?", "Most recent oncology evaluation", "Are oncology records available?",
  ],
  "18": [
    "Diagnosed with diabetes?", "Type of diabetes", "Date of diagnosis", "Currently using insulin?", "Other diabetes medications?",
    "Most recent HbA1c, if known", "Diabetic complications?", "History of diabetic neuropathy?", "Non-healing wounds or ulcers?",
  ],
  "19": ["Additional medication screening"],
  "20": [
    "Medication allergies?", "Food allergies?", "Latex allergy?", "Reactions to local anesthetics?", "Reactions to anesthesia?",
    "Reactions to injectable medications?", "Reactions to vaccines?", "History of anaphylaxis?",
  ],
  "21": [
    "Currently have an active infection?", "Recent fever?", "Recently completed antibiotics?", "History of recurring infections?",
    "Diagnosed with hepatitis B or C?", "Diagnosed with HIV?", "Open wounds or active skin infections?", "Recent hospitalization due to infection?",
    "Previous organ or tissue transplant?", "Current immune-suppressing medications?", "Date of most recent vaccination",
  ],
  "22": ["Pacemaker?", "Artificial joint?", "Spinal hardware?", "Complications from anesthesia?", "Upcoming surgical procedures?"],
  "23": ["Have you previously received regenerative medicine treatments?"],
  "24": [
    "Pregnant or possibly pregnant?", "Currently breastfeeding?", "Planning to become pregnant?", "Experienced menopause?",
    "Receiving fertility treatments?", "Receiving hormone replacement therapy?",
  ],
  "25": [
    "Current smoking or nicotine use?", "Previous smoking?", "Tobacco or nicotine products used", "Frequency of use", "Alcohol consumption?",
    "Frequency of alcohol use", "Recreational substance use?", "Exercise frequency", "Sleep quality", "Specific diet?",
    "Significant occupational or personal stress?",
  ],
  "26": [
    "Date of most recent physical examination", "Date of most recent bloodwork", "Recommended preventative cancer screenings completed?",
    "Colonoscopy?", "Mammogram, if applicable?", "PSA screening, if applicable?", "Bone density scan?", "Any abnormal recent screening findings?",
  ],
  "27": ["Immediate biological family history"],
};
/** The questions the PDF asks "for every" medication, allergy, surgery and treatment. */
const PDF_ROWS: Record<string, string[]> = {
  "s19.medications": ["Medication name", "Dosage", "Frequency", "Reason for taking medication"],
  "s20.allergies": ["Allergen", "Type of reaction", "Severity", "Approximate date of reaction"],
  "s22.entries": [
    "Procedure or reason for hospitalization", "Date", "Facility or hospital", "Outcome", "Complications", "Implanted medical devices or hardware",
  ],
  "s23.treatments": [
    "Treatment type", "Treatment date", "Clinic or provider", "Country where treatment occurred", "Condition being addressed",
    "Administration method, if known", "Number of treatments received", "Changes in symptoms?", "Duration of symptom changes",
    "Adverse reactions or complications?", "Previous treatment records available?",
  ],
};
const PDF_OPTIONS: Record<string, string[]> = {
  "s16.cardiovascular": ["Heart disease", "Heart attack", "Arrhythmia", "Heart failure", "High blood pressure", "Low blood pressure"],
  "s16.circulatory": ["Blood clots", "DVT", "Pulmonary embolism", "Peripheral artery disease", "Varicose veins"],
  "s16.pulmonary": ["Asthma", "COPD", "Emphysema", "Bronchitis", "Tuberculosis", "Sleep apnea"],
  "s16.gastrointestinal": ["Acid reflux", "Ulcers", "Inflammatory bowel disease", "Chronic diarrhea", "Gallbladder disease"],
  "s16.liver": ["Hepatitis", "Fatty liver disease", "Cirrhosis", "Jaundice"],
  "s16.kidney": ["Chronic kidney disease", "Kidney failure", "Dialysis", "Stones"],
  "s16.endocrine": ["Diabetes", "Thyroid disease", "Adrenal disorders", "Hormonal imbalances"],
  "s16.hematological": ["Anemia", "Bleeding disorders", "Clotting disorders", "Low platelet count"],
  "s16.immune": ["Immune deficiency", "Autoimmune disorders", "Recurrent infections"],
  "s16.mental": ["Depression", "Anxiety", "PTSD", "Other diagnoses"],
  "s17.treatment": ["Surgery", "Chemotherapy", "Radiation", "Immunotherapy", "Other"],
  "s19.classes": [
    "Blood thinners or anticoagulants", "Antiplatelet medications", "Corticosteroids", "Immunosuppressants", "Biologic medications", "Pain medications",
    "Diabetes medications", "Hormone replacement therapy", "Human growth hormone", "Peptides", "Vitamins", "Herbal supplements",
    "Other over-the-counter medications",
  ],
  "s27.conditions": [
    "Diabetes", "Heart disease", "Stroke", "Hypertension", "Cancer", "Leukemia", "Kidney disease", "Thyroid disorders", "Autoimmune conditions",
    "Neurological disorders", "Arthritis", "Blood clotting disorders", "Hormonal disorders", "Respiratory disease", "Mental health disorders",
    "Other hereditary medical conditions", "None", "Unknown",
  ],
};

describe("wording and order match the Patient Application PDF", () => {
  it.each(Object.keys(PDF))("section %s", (n) => expect(pdfLabels(n)).toEqual(PDF[n]));
  it.each(Object.keys(PDF_ROWS))("%s", (id) => expect(field(id).row!.filter((c) => !c.source).map((c) => c.label)).toEqual(PDF_ROWS[id]));
  it.each(Object.keys(PDF_OPTIONS))("options of %s", (id) => expect(options(id)).toEqual(PDF_OPTIONS[id]));
  it("lists the PDF's treatment types", () => {
    expect(field("s23.treatments").row![0].options!.map((o) => o.label)).toEqual([
      "Stem cell therapy", "MUSE cell therapy", "Exosome therapy", "PRP therapy", "Bone marrow aspirate concentrate", "Peptide therapy",
      "Other biologic therapies",
    ]);
  });
});

it("requires nothing in sections 16–27 beyond a description of Other", () => {
  expect(errors(adult)).toEqual([]);
  expect(errors({ ...adult, "s16.mental": ["other"], "s17.ever": "yes", "s17.treatment": ["other"], "s27.conditions": ["other"] })).toEqual([
    "s16.mental.other", "s17.treatment.other", "s27.conditions.other",
  ]);
});

describe("section 16", () => {
  it("16.01 opens the PDF's four details for each chosen diagnosis only", () => {
    const fields = form.sections.find((s) => s.number === "16")!.fields;
    const a: Answers = { "s16.pulmonary": ["asthma"], "s16.kidney": ["stones"] };
    const details = fields.filter((f) => f.group && shown(a, f.id));
    expect([...new Set(details.map((f) => f.group))]).toEqual(["Asthma", "Stones"]);
    expect(details.filter((f) => f.group === "Asthma").map((f) => f.label)).toEqual(["Date of diagnosis", "Current status", "Current treatment", "Relevant complications"]);
    expect(change({ ...a, "s16.pulmonary.asthma.date": "2010" }, "s16.pulmonary", undefined).removed.map((r) => r.label)).toEqual(["Asthma: Date of diagnosis"]);
  });
  it("takes any number of other conditions", () => {
    expect(shown({ "s16.hasOther": "yes" }, "s16.others")).toBe(true);
    expect(shown({ "s16.hasOther": "no" }, "s16.others")).toBe(false);
  });
  it("16.03 describes a shared diagnosis in one place", () => {
    expect(form.fields.has("s16.immune.autoimmune-disorders.date")).toBe(false);
    expect(notes({ "s16.immune": ["autoimmune-disorders"] }, "s16.immune")).toHaveLength(1);
    expect(form.fields.has("s16.endocrine.diabetes.date")).toBe(false);
    const imbalance: Answers = { "s16.endocrine": ["hormonal-imbalances"] };
    expect(shown(imbalance, "s16.endocrine.hormonal-imbalances.date")).toBe(true);
    const both = { ...imbalance, "s03.reasons": ["hormonal-health"], "s15.imbalance": "yes" };
    expect(shown(both, "s16.endocrine.hormonal-imbalances.date")).toBe(false);
    expect(notes(both, "s16.endocrine")).toHaveLength(1);
  });
  it("16.04 flags clotting, bleeding, heart and immune history", () => {
    for (const [id, v] of [["cardiovascular", "heart-disease"], ["circulatory", "blood-clots"], ["hematological", "bleeding-disorders"], ["immune", "immune-deficiency"]]) {
      expect(flags({ [`s16.${id}`]: [v] })).toEqual(expect.arrayContaining(["16.02", "16.04"]));
    }
    expect(flags({ "s16.pulmonary": ["asthma"] })).not.toContain("16.04");
  });
  it("asks staff to confirm a list left blank", () => {
    expect(flags({})).toEqual(expect.arrayContaining(["16-blank", "19-blank"]));
    const given = flags({ "s16.liver": ["jaundice"], "s19.taking": "yes", "s19.classes": ["vitamins"] });
    for (const id of ["16-blank", "19-blank"]) expect(given).not.toContain(id);
  });
});

describe("section 17", () => {
  const had = { ...adult, "s17.ever": "yes", "s17.type": "Example", "s17.current": "no", "s17.remission": "yes" };
  it("T03: changing Yes to No asks first, then leaves the details out", () => {
    const plan = change(had, "s17.ever", "no");
    expect(plan.removed.map((r) => r.fieldId)).toEqual(["s17.type", "s17.current", "s17.remission"]);
    expect(shown(plan.next, "s17.type")).toBe(false);
    expect(Object.keys(buildSubmission(form, { ...had, "s17.ever": "no" }, ctx).answers).filter((k) => k.startsWith("s17"))).toEqual(["s17.ever"]);
  });
  it("17.02 flags current treatment, no confirmed remission and unknown status", () => {
    expect(flags(had)).not.toContain("17.02");
    for (const extra of [{ "s17.current": "yes" }, { "s17.remission": "no" }, { "s17.remission": "unsure" }, { "s17.remission": undefined }, { "s17.ever": "unsure" }]) {
      expect(flags({ ...had, ...extra })).toContain("17.02");
    }
    expect(flags({ "s17.ever": "no" })).not.toContain("17.02");
  });
  it("17.03 offers an upload or help", () => {
    expect(shown({ ...had, "s17.records": "yes" }, "s17.recordFiles")).toBe(true);
    expect(notes({ ...had, "s17.records": "no" }, "s17.records")).toHaveLength(1);
    expect(flags({ ...had, "s17.records": "unsure" })).toContain("17.03");
  });
});

describe("section 18", () => {
  it("18.01 and 18.04 open for Yes or a diagnosis in section 16, without asking twice", () => {
    expect(shown({ "s18.diabetes": "yes" }, "s18.insulin")).toBe(true);
    for (const v of ["no", "unsure"]) expect(shown({ "s18.diabetes": v }, "s18.insulin")).toBe(false);
    expect(flags({ "s18.diabetes": "unsure" })).toContain("G04:s18.diabetes");
    const chosen = { "s16.endocrine": ["diabetes"] };
    expect([shown(chosen, "s18.diabetes"), shown(chosen, "s18.insulin")]).toEqual([false, true]);
  });
  it("18.02 and 18.03 open their details", () => {
    const a = { "s18.diabetes": "yes" };
    for (const id of ["s18.insulin", "s18.otherMedication"]) expect(shown({ ...a, [id]: "yes" }, "s18.medication")).toBe(true);
    expect(shown({ ...a, "s18.hba1c": "6.8" }, "s18.hba1cDate")).toBe(true);
    for (const [id, d] of [["s18.complications", "s18.complicationDetails"], ["s18.wounds", "s18.woundDetails"]]) {
      expect(shown({ ...a, [id]: "yes" }, d)).toBe(true);
      expect(flags({ ...a, [id]: "yes" })).toContain("18.03");
    }
  });
});

describe("section 19", () => {
  const taking = (row: Record<string, string>): Answers => ({ ...adult, "s19.taking": "yes", "s19.medications": [row] });
  it("T04 and 19.01: an unknown dose is accepted as written and flagged", () => {
    for (const dose of ["Unknown", "unknown", undefined]) {
      const a = taking({ "row.name": "Example", ...(dose ? { "row.dose": dose } : {}) });
      expect(errors(a)).toEqual([]);
      expect(flags(a)).toContain("19.01");
      expect(buildSubmission(form, a, ctx).answers["s19.medications"]).toEqual(a["s19.medications"]);
    }
    expect(flags(taking({ "row.name": "Example", "row.dose": "5" }))).not.toContain("19.01");
  });
  it("19.02 asks for details of the listed classes only", () => {
    const detailed = form.sections.find((s) => s.number === "19")!.fields.filter((f) => f.id.endsWith(".start")).map((f) => f.group);
    expect(detailed).toEqual([
      "Blood thinners or anticoagulants", "Antiplatelet medications", "Corticosteroids", "Immunosuppressants", "Biologic medications",
      "Diabetes medications", "Hormone replacement therapy", "Human growth hormone", "Peptides",
    ]);
    expect(shown({ "s19.classes": ["peptides"] }, "s19.peptides.reason")).toBe(true);
    expect(shown({ "s19.classes": ["vitamins"] }, "s19.peptides.reason")).toBe(false);
  });
  it("19.03 flags blood thinners and immune-suppressing medication from any section", () => {
    for (const a of [{ "s19.classes": ["antiplatelet-medications"] }, { "s19.classes": ["blood-thinners-or-anticoagulants"] }, { "s21.immuneMedication": "yes" }]) expect(flags(a)).toContain("19.03");
    expect(flags({ "s19.classes": ["vitamins"] })).not.toContain("19.03");
  });
  it("19.04 points out a contradiction, allows an explanation and flags it", () => {
    for (const a of [{ "s18.diabetes": "yes", "s18.insulin": "yes" }, { "s19.classes": ["vitamins"] }, { "s03.reasons": ["longevity"], "s12.hormoneTherapy": "yes" }] as Answers[]) {
      const no = { ...adult, ...a, "s19.taking": "no" };
      expect(notes(no, "s19.taking")).toHaveLength(1);
      expect(shown(no, "s19.explanation")).toBe(true);
      expect(errors(no)).toEqual([]);
      expect(flags(no)).toContain("19.04");
    }
    expect(flags({ "s19.taking": "no" })).not.toContain("19.04");
  });
  it("asks about hormone therapy once across sections 12, 15, 19 and 24", () => {
    expect(shown({}, "s24.hormoneTherapy")).toBe(true);
    for (const a of [{ "s03.reasons": ["longevity"] }, { "s03.reasons": ["hormonal-health"] }, { "s19.classes": ["hormone-replacement-therapy"] }]) expect(shown(a, "s24.hormoneTherapy")).toBe(false);
    expect(notes({ "s03.reasons": ["longevity"], "s12.hormoneTherapy": "yes" }, "s19.classes")).toHaveLength(1);
  });
});

describe("sections 20–23", () => {
  it("20.01 and 20.03 open the list and the foods", () => {
    for (const id of ["medication", "food", "latex", "localAnesthetic", "anesthesia", "injectable", "vaccine", "anaphylaxis"]) {
      expect(shown({ [`s20.${id}`]: "yes" }, "s20.allergies")).toBe(true);
      expect(shown({ [`s20.${id}`]: "no" }, "s20.allergies")).toBe(false);
    }
    expect([shown({ "s20.food": "yes" }, "s20.foods"), shown({ "s20.latex": "yes" }, "s20.foods")]).toEqual([true, false]);
  });
  it("20.02 gives anaphylaxis and severe reactions priority", () => {
    const severe = { "s20.vaccine": "yes", "s20.allergies": [{ "row.allergen": "Example", "row.severity": "severe" }] };
    for (const a of [{ "s20.anaphylaxis": "yes" }, severe]) expect(flags(a)).toContain("20.02");
    expect(flags({ ...severe, "s20.allergies": [{ "row.severity": "mild" }] })).not.toContain("20.02");
  });
  it("21.01–21.03 open their details and flag them", () => {
    for (const id of ["active", "fever", "antibiotics", "recurring"]) expect([shown({ [`s21.${id}`]: "yes" }, "s21.status"), flags({ [`s21.${id}`]: "yes" }).includes("21.01")]).toEqual([true, true]);
    for (const id of ["hepatitis", "hiv", "transplant", "immuneMedication"]) expect([shown({ [`s21.${id}`]: "yes" }, "s21.confidentialDetails"), flags({ [`s21.${id}`]: "yes" }).includes("21.02")]).toEqual([true, true]);
    for (const id of ["wounds", "hospitalized"]) expect([shown({ [`s21.${id}`]: "yes" }, "s21.woundLocation"), flags({ [`s21.${id}`]: "yes" }).includes("21.03")]).toEqual([true, true]);
  });
  it("21.02 and 21.04 allow a private discussion", () => {
    for (const id of ["s21.hepatitis", "s21.hiv", "s21.transplant", "s21.immuneMedication", "s21.vaccination"]) {
      expect(errors({ ...adult, [id]: DISCUSS })).toEqual([]);
      expect(flags({ [id]: DISCUSS })).toContain(`G10:${id}`);
    }
  });
  it("22.01 opens for surgery reported earlier, so it is described once", () => {
    for (const a of [{ "s22.any": "yes" }, { "s03.reasons": ["chronic-pain"], "s09.surgery": "yes" }, { "s03.reasons": ["autoimmune"], "s11.diagnosed": "yes", "s11.hospitalized": "yes" }] as Answers[]) expect(shown(a, "s22.entries")).toBe(true);
    expect(shown({ "s22.any": "no" }, "s22.entries")).toBe(false);
  });
  it("22.02 and 22.03 ask for details and flag them", () => {
    for (const id of ["s22.pacemaker", "s22.joint", "s22.spinal"]) expect([shown({ [id]: "yes" }, `${id}.type`), flags({ [id]: "yes" }).includes("22.02")]).toEqual([true, true]);
    for (const [id, d] of [["s22.anesthesia", "s22.anesthesiaDetails"], ["s22.upcoming", "s22.upcomingDate"]]) expect([shown({ [id]: "yes" }, d), flags({ [id]: "yes" }).includes("22.03")]).toEqual([true, true]);
  });
  it("23.01 and 23.02 cover each treatment, its records and complications", () => {
    const a = (row: Record<string, string>): Answers => ({ ...adult, "s23.any": "yes", "s23.treatments": [row] });
    expect(errors(a({ "row.type": "other" }))).toEqual(["s23.treatments[0].row.type.other"]);
    expect([shown(a({ "row.records": "yes" }), "s23.recordFiles"), shown(a({ "row.records": "no" }), "s23.recordFiles")]).toEqual([true, false]);
    expect(flags(a({ "row.adverse": "yes" }))).toContain("23.02-complications");
    expect(flags(a({ "row.records": "no" }))).toContain("23.02-records");
  });
});

describe("sections 24–27", () => {
  it("24.01 and 26.02 never depend on sex or gender", () => {
    for (const sex of ["female", "male", "intersex", undefined]) {
      const a = { ...adult, "s01.sexAtBirth": sex };
      expect(open(a, "24") && shown(a, "s24.pregnant") && shown(a, "s26.mammogram") && shown(a, "s26.psa")).toBe(true);
    }
    expect(options("s26.psa")).toEqual(["Yes", "No", "Unsure", "N/A"]);
    for (const id of ["s24.pregnant", "s24.menopause", "s26.mammogram", "s26.psa"]) expect(errors({ ...adult, [id]: DISCUSS })).toEqual([]);
  });
  it("24.02 flags pregnancy, breastfeeding and fertility treatment", () => {
    for (const id of ["pregnant", "breastfeeding", "fertility"]) expect(flags({ [`s24.${id}`]: "yes" })).toContain("24.02");
    expect(flags({ "s24.planning": "yes" })).not.toContain("24.02");
  });
  it("25.01–25.03 open their details", () => {
    for (const [a, id] of [["smoking", "products"], ["smoked", "nicotineFrequency"], ["alcohol", "alcoholFrequency"], ["substances", "substanceDetails"], ["diet", "dietDetails"], ["stress", "stressDetails"]]) {
      expect([shown({ [`s25.${a}`]: "yes" }, `s25.${id}`), shown({ [`s25.${a}`]: "no" }, `s25.${id}`)]).toEqual([true, false]);
    }
  });
  it("26.01 asks for dates and flags abnormal findings", () => {
    for (const id of ["colonoscopy", "mammogram", "psa", "bone"]) expect([shown({ [`s26.${id}`]: "yes" }, `s26.${id}.date`), shown({ [`s26.${id}`]: "no" }, `s26.${id}.date`)]).toEqual([true, false]);
    expect(shown({ "s26.abnormal": "yes" }, "s26.abnormalFiles")).toBe(true);
    expect(flags({ "s26.abnormal": "yes" })).toContain("26.01");
  });
  it("27.01 asks who, for each chosen condition, and keeps None exclusive", () => {
    expect([shown({ "s27.conditions": ["stroke"] }, "s27.stroke.relative"), shown({ "s27.conditions": ["stroke"] }, "s27.cancer.relative")]).toEqual([true, false]);
    expect(toggleOption(field("s27.conditions"), ["stroke"], "none")).toMatchObject({ next: ["none"], replaced: [{ value: "stroke" }] });
  });
});
