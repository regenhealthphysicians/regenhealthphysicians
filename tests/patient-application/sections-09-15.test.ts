import { describe, expect, it } from "vitest";
import { PATIENT_FORM as form } from "@/lib/patient-application/config/form";
import { buildSubmission, sanitizeAnswers, toggleOption, validate } from "@/lib/patient-application/engine";
import { DISCUSS, PREFER_NOT, type Answers } from "@/lib/patient-application/types";
import { ctx } from "./fixture";
import { adult, change, errors, field, flags, notes, open, options, pdfLabels, shown } from "./helpers";

const with_ = (reason: string, more: Answers = {}): Answers => ({ ...adult, "s03.reasons": [reason], ...more });
const ortho = (a: Answers = {}) => with_("joint-orthopedic", a);
const neuro = (a: Answers = {}) => with_("neurological", a);
const auto = (a: Answers = {}) => with_("autoimmune", a);
const well = (a: Answers = {}) => with_("longevity", a);
const hair = (a: Answers = {}) => with_("hair-restoration", a);
const skin = (a: Answers = {}) => with_("skin-aesthetics", a);
const sexual = (a: Answers = {}) => with_("sexual-wellness", a);

/** Wording and order copied from the Patient Application PDF, pages 5–8. */
const PDF: Record<string, string[]> = {
  "09": [
    "Affected body areas", "Diagnosed conditions", "Was the condition caused by an injury?", "When did the injury occur?",
    "How would you describe the pain?", "Average pain level (0-10)", "Activities that worsen symptoms", "Swelling or inflammation?",
    "Stiffness?", "Reduced range of motion?", "Does the condition interfere with sleep?", "Previous physical therapy?",
    "Previous corticosteroid injections?", "Previous hyaluronic acid injections?", "Previous orthopedic surgery?",
    "Have you had an MRI, CT scan or X-ray?", "Date of most recent imaging",
  ],
  "10": [
    "Neurological diagnosis", "Date of diagnosis", "Currently seeing a neurologist?", "Is the condition stable or progressive?",
    "Location of spinal injury or lesion, if applicable", "Current symptoms",
  ],
  "11": [
    "Have you been diagnosed with an autoimmune or inflammatory disorder?", "What is your diagnosis?", "When were you diagnosed?",
    "Are you currently experiencing a flare-up?", "How frequently do flare-ups occur?", "Which organs or areas are affected?",
    "Are you taking immunosuppressive medications?", "Are you receiving biologic medications?", "Have you received corticosteroid treatment?",
    "Have you been hospitalized for the condition?", "Are recent autoimmune or inflammatory laboratory results available?",
  ],
  "12": [
    "Primary wellness goals", "Current energy levels", "Typical nightly sleep duration", "Do you wake feeling rested?",
    "How frequently do you exercise?", "Types of physical activity", "Do you participate in competitive athletics?",
    "Prolonged recovery after exercise?", "Previous hormone testing?", "Previous longevity or wellness program?",
    "Currently receiving hormone replacement therapy?", "Recent laboratory results available?",
  ],
  "13": [
    "When did you first notice hair thinning or loss?", "Which areas are affected?", "Gradual or sudden hair loss?", "Family history of hair loss?",
    "Diagnosed with alopecia?", "Recent hormonal changes?", "Recent illness or significant stress?",
    "Current hair restoration products or medications?", "Previous PRP for hair restoration?", "Previous hair transplant?",
    "Any scalp conditions?", "Comfortable providing photographs through a secure portal for physician evaluation?",
  ],
  "14": [
    "Concerns to address", "Diagnosed skin conditions?", "History of abnormal scarring or keloids?", "Previous cosmetic injections?",
    "Previous laser treatments?", "Previous cosmetic surgery?", "Current prescription skincare products?",
    "Complications from previous aesthetic procedures?",
  ],
  "15": [
    "What concerns would you like to discuss?", "When did these concerns begin?", "Diagnosed hormonal imbalance?", "Changes in libido?",
    "Changes in sexual function?", "Symptoms associated with menopause or perimenopause?", "Current hormone replacement therapy?",
    "Previous testosterone therapy?", "Previous treatment for sexual health concerns?", "Recent hormone laboratory results available?",
    "Would you prefer to discuss these concerns directly with a physician?",
  ],
};

describe("wording and order match the Patient Application PDF", () => {
  it.each(Object.keys(PDF))("section %s", (n) => expect(pdfLabels(n)).toEqual(PDF[n]));
  it("asks which side for each body area", () => expect(field("s09.side.knee").label).toBe("Which side of your body is affected?"));
  it("lists the PDF's options", () => {
    expect(options("s09.areas")).toEqual([
      "Neck", "Shoulder", "Elbow", "Wrist", "Hand or fingers", "Upper back", "Lower back", "Hip", "Knee", "Ankle", "Foot", "Multiple joints", "Other",
    ]);
    expect(options("s09.diagnoses")).toEqual([
      "Osteoarthritis", "Rheumatoid arthritis", "Degenerative disc disease", "Herniated disc", "Spinal stenosis", "Tendinitis", "Bursitis",
      "Rotator cuff injury", "Meniscus injury", "Ligament injury", "Cartilage damage", "Muscle injury", "Sports-related injury",
      "Avascular necrosis", "Other orthopedic conditions",
    ]);
    expect(options("s10.symptoms")).toEqual([
      "Changes in vision", "Involuntary eye movements", "Muscle weakness", "Muscle atrophy", "Difficulty walking", "Decreased grip strength",
      "Loss of consciousness", "Seizures", "Difficulty speaking", "Difficulty swallowing", "Tremors", "Numbness or tingling",
      "Involuntary muscle movements", "Spasticity", "Abnormal reflexes", "Balance or coordination problems", "Memory impairment",
      "Cognitive difficulties", "Headaches", "Dizziness", "Sleep disturbances", "Bladder or bowel dysfunction",
    ]);
    expect(options("s12.goals")).toHaveLength(11);
    expect(options("s14.concerns")).toEqual([
      "Fine lines and wrinkles", "Loss of skin elasticity", "Uneven skin tone", "Skin texture", "Acne scarring", "Surgical scarring",
      "Sun damage", "Hyperpigmentation", "General skin aging", "Other concerns",
    ]);
  });
});

it("requires nothing in sections 09–15 beyond a description of Other", () => {
  for (const r of ["joint-orthopedic", "neurological", "autoimmune", "longevity", "hair-restoration", "skin-aesthetics", "sexual-wellness"]) expect(errors(with_(r)), r).toEqual([]);
  expect(errors(ortho({ "s09.areas": ["other"], "s09.diagnoses": ["other"] }))).toEqual(["s09.areas.other", "s09.diagnoses.other"]);
});

describe("section 09", () => {
  it("09.01 asks the side for each chosen area only", () => {
    const a = ortho({ "s09.areas": ["knee", "neck"] });
    expect(form.sections.find((s) => s.number === "09")!.fields.filter((f) => f.id.startsWith("s09.side.") && shown(a, f.id)).map((f) => f.group)).toEqual(["Neck", "Knee"]);
    expect(options("s09.side.knee")).toEqual(["Left", "Right", "Both", "Midline", "N/A"]);
    const plan = change({ ...a, "s09.side.knee": "left" }, "s09.areas", ["neck"]);
    expect(plan.removed.map((r) => r.label)).toEqual(["Knee: Which side of your body is affected?"]);
  });
  it("09.02 asks about the injury only after Yes", () => {
    for (const id of ["s09.injuryDate", "s09.injuryDetails"]) {
      expect(shown(ortho({ "s09.injury": "yes" }), id)).toBe(true);
      for (const v of ["no", "unsure"]) expect(shown(ortho({ "s09.injury": v }), id)).toBe(false);
    }
  });
  it("09.03 accepts 0 to 10 or N/A for pain", () => {
    for (const v of ["0", "10", "na"]) expect(errors(ortho({ "s09.painLevel": v }))).toEqual([]);
    expect(errors(ortho({ "s09.painLevel": "11" }))).toEqual(["s09.painLevel"]);
  });
  it("09.04 asks for date and outcome, and leaves surgery to section 22", () => {
    for (const id of ["s09.therapy", "s09.steroid", "s09.hyaluronic"]) expect(shown(ortho({ [id]: "yes" }), `${id}.outcome`)).toBe(true);
    expect(form.fields.has("s09.surgery.date")).toBe(false);
    expect(notes(ortho({ "s09.surgery": "yes" }), "s09.surgery")).toHaveLength(1);
  });
  it("09.05 asks for the type and date of imaging", () => {
    expect(shown(ortho({ "s09.imaging": "yes" }), "s09.imagingDate") && shown(ortho({ "s09.imaging": "yes" }), "s09.imagingType")).toBe(true);
    expect(shown(ortho({ "s09.imaging": "no" }), "s09.imagingDate")).toBe(false);
  });
});

describe("section 10", () => {
  it("10.01 asks for the diagnosis once one is known, and always for symptoms", () => {
    expect(shown(neuro({ "s10.diagnosed": "yes" }), "s10.diagnosis")).toBe(true);
    expect(shown(neuro({ "s10.diagnosed": "no" }), "s10.date")).toBe(false);
    expect(shown(neuro(), "s10.symptoms")).toBe(true);
  });
  it("10.02 asks where a spinal injury or lesion is", () => {
    for (const id of ["s10.spinalLocation", "s10.spinalRecord"]) expect([shown(neuro({ "s10.spinal": "yes" }), id), shown(neuro(), id)]).toEqual([true, false]);
  });
  it("10.03 flags symptoms or progression for a physician", () => {
    expect(flags(neuro({ "s10.symptoms": ["tremors"] }))).toContain("10.03");
    expect(flags(neuro({ "s10.course": "progressive" }))).toContain("10.03");
    expect(flags(neuro({ "s10.course": "stable" }))).not.toContain("10.03");
    expect(flags(neuro({ "s10.course": "unsure" }))).toContain("G04:s10.course");
  });
  it("10.00 opens for a condition disclosed in section 16 without asking twice", () => {
    const a = { ...adult, "s16.neurological": "yes" };
    expect([open(a, "10"), shown(a, "s10.diagnosed"), shown(a, "s10.diagnosis")]).toEqual([true, false, true]);
    expect(shown(neuro(), "s16.neurological")).toBe(false);
    expect(change(adult, "s16.neurological", "yes").opened.map((s) => s.number)).toEqual(["10"]);
  });
});

describe("section 11", () => {
  it("11.01 hides everything after No, and never treats Unsure as No", () => {
    const ids = ["s11.flare", "s11.organs", "s11.immunosuppressive", "s11.labs"];
    for (const id of ids) {
      expect([shown(auto({ "s11.diagnosed": "yes" }), id), shown(auto({ "s11.diagnosed": "unsure" }), id), shown(auto({ "s11.diagnosed": "no" }), id)], id).toEqual([true, true, false]);
    }
    expect(shown(auto({ "s11.diagnosed": "unsure" }), "s11.date")).toBe(false);
  });
  it("11.02 asks about and flags a current flare-up", () => {
    const a = auto({ "s11.diagnosed": "yes", "s11.flare": "yes" });
    expect(shown(a, "s11.flareSymptoms") && shown(a, "s11.flareDetails")).toBe(true);
    expect(flags(a)).toContain("11.02");
  });
  it("11.03 asks for medication details", () => {
    for (const id of ["s11.immunosuppressive", "s11.biologic", "s11.corticosteroid"]) expect(shown(auto({ "s11.diagnosed": "yes", [id]: "yes" }), "s11.medication")).toBe(true);
  });
  it("11.04 offers an upload, or help with records", () => {
    const a = (v: string) => auto({ "s11.diagnosed": "yes", "s11.labs": v });
    expect(shown(a("yes"), "s11.labFiles")).toBe(true);
    for (const v of ["no", "unsure"]) {
      expect(notes(a(v), "s11.labs")).toHaveLength(1);
      expect(flags(a(v))).toContain("11.04");
    }
  });
  it("11.00 opens for a relevant diagnosis given elsewhere", () => {
    for (const a of [{ "s16.immune": ["autoimmune-disorders"] }, { "s16.gastrointestinal": ["inflammatory-bowel-disease"] }, ortho({ "s09.diagnoses": ["rheumatoid-arthritis"] })]) {
      expect([open(a, "11"), shown(a, "s11.diagnosed"), shown(a, "s11.diagnosis")]).toEqual([true, false, true]);
    }
    expect(open({ "s16.immune": ["recurrent-infections"] }, "11")).toBe(false);
  });
});

describe("sections 12–14", () => {
  it("12.02–12.04 open their details", () => {
    expect(shown(well({ "s12.competitive": "yes" }), "s12.sport")).toBe(true);
    for (const id of ["s12.hormoneTesting", "s12.labs"]) expect(shown(well({ [id]: "yes" }), "s12.labDate") && shown(well({ [id]: "yes" }), "s12.labFiles")).toBe(true);
    expect(shown(well({ "s12.program": "yes" }), "s12.programDetails")).toBe(true);
    expect(shown(well({ "s12.hormoneTherapy": "yes" }), "s12.hormoneDetails")).toBe(true);
    expect(shown(well(), "s12.labFiles")).toBe(false);
  });
  it("13.02 asks for type, date and outcome of each earlier treatment", () => {
    for (const id of ["s13.products", "s13.prp", "s13.transplant"]) {
      for (const d of ["type", "date", "outcome"]) expect([shown(hair({ [id]: "yes" }), `${id}.${d}`), shown(hair({ [id]: "no" }), `${id}.${d}`)]).toEqual([true, false]);
    }
  });
  it("13.03 offers photos only after Yes, and keeps them optional", () => {
    expect(shown(hair({ "s13.photos": "yes" }), "s13.photoFiles")).toBe(true);
    expect(shown(hair({ "s13.photos": "no" }), "s13.photoFiles")).toBe(false);
    expect(errors(hair({ "s13.photos": "yes" }))).toEqual([]);
  });
  it("14.02 asks about earlier procedures and complications", () => {
    for (const id of ["s14.injections", "s14.laser", "s14.surgery"]) {
      expect(shown(skin({ [id]: "yes" }), `${id}.date`) && shown(skin({ [id]: "yes" }), "s14.complications")).toBe(true);
    }
    expect(shown(skin(), "s14.complications")).toBe(false);
    expect(shown(skin({ "s14.laser": "yes", "s14.complications": "yes" }), "s14.complicationDetails")).toBe(true);
  });
});

describe("section 15", () => {
  const followUps = form.sections.find((s) => s.number === "15")!.fields.map((f) => f.id).filter((id) => id !== "s15.concerns" && id !== "s15.direct");
  it("15.01 and T07: private or declined hides every follow-up, never blocks, and creates a physician task", () => {
    for (const a of [sexual({ "s15.concerns": DISCUSS }), sexual({ "s15.concerns": PREFER_NOT }), sexual({ "s15.direct": "yes" })]) {
      expect(followUps.filter((id) => shown(a, id))).toEqual([]);
      expect(errors(a)).toEqual([]);
      expect(flags(a)).toContain("15.01");
    }
    const plan = change(sexual({ "s15.libido": "yes" }), "s15.direct", "yes");
    expect(plan.removed.map((r) => r.fieldId)).toEqual(["s15.libido"]);
    expect(buildSubmission(form, { ...sexual({ "s15.libido": "yes" }), "s15.direct": "yes" }, ctx).answers).not.toHaveProperty("s15.libido");
  });
  it("lets every sensitive question be declined on its own", () => {
    for (const id of ["s15.onset", "s15.imbalance", "s15.libido", "s15.function", "s15.menopause", "s15.testosterone", "s15.treatment", "s15.labs"]) {
      expect(errors(sexual({ [id]: DISCUSS }))).toEqual([]);
      expect(flags(sexual({ [id]: DISCUSS }))).toContain(`G10:${id}`);
    }
  });
  it("15.02 offers optional details", () => {
    for (const id of ["s15.imbalance", "s15.hormoneTherapy", "s15.testosterone", "s15.treatment"]) expect(shown(sexual({ [id]: "yes" }), "s15.details")).toBe(true);
    expect(shown(sexual(), "s15.details")).toBe(false);
  });
  it("asks about hormone therapy once when section 12 applies too", () => {
    expect(shown(sexual(), "s15.hormoneTherapy")).toBe(true);
    expect(shown({ "s03.reasons": ["sexual-wellness", "longevity"] }, "s15.hormoneTherapy")).toBe(false);
  });
});

describe("declining a list and uploaded files", () => {
  it("accepts a declined list, and replaces that when an option is chosen", () => {
    expect(errors({ ...adult, "s16.mental": DISCUSS })).toEqual([]);
    expect(sanitizeAnswers(form, { "s16.mental": DISCUSS, "s16.liver": DISCUSS })).toEqual({ "s16.mental": DISCUSS });
    expect(toggleOption(field("s16.mental"), DISCUSS, "anxiety")).toEqual({ next: ["anxiety"], replaced: [] });
  });
  it("keeps only the reference, name and size of a file", () => {
    const file = { "file.id": "1", "file.name": "a.pdf", "file.size": "5" };
    expect(sanitizeAnswers(form, { "s13.photoFiles": [{ ...file, bytes: "x" }, null, { "file.id": "2" }] })).toEqual({ "s13.photoFiles": [file] });
    const a = hair({ "s13.photos": "yes", "s13.photoFiles": [file] });
    expect(validate(form, a, ctx).filter((e) => e.step < 10)).toEqual([]);
    expect(buildSubmission(form, a, ctx).answers["s13.photoFiles"]).toEqual([file]);
    expect(change(a, "s13.photos", "no").removed.map((r) => r.fieldId)).toEqual(["s13.photoFiles"]);
  });
});
