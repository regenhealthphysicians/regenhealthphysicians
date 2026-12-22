/** Values the clinic may change. Each one is listed in docs/OPEN_QUESTIONS.md until the clinic confirms it. */
export const SETTINGS = {
  /** Default used by rules 01.03 and 06.01. */
  minorUnderAge: 18,
  /** "Today" for date checks is the date at the clinic. */
  clinicTimeZone: "America/New_York",
  /** Supplied by the owner on 23 December 2026. Needs clinic approval. */
  emergencyNotice:
    "This form is not for medical emergencies and is not monitored in real time. If you are having an emergency, call 911 or go to the nearest emergency room.",
  whatHappensNext: "Thank you. Our team will review your application and contact you about next steps.",
  /** Word for word from the site's existing forms (components/TypeformFlow.tsx). A link to the SMS terms follows it. */
  smsConsent:
    "Optional: text me about scheduling and appointment reminders. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.",
  /** Rule 02.03. "methods" lists the consultation methods a clinic supports. */
  clinics: [
    {
      value: "new-york",
      label: "New York",
      timeZoneNote: "This clinic is in the Eastern time zone.",
      methods: ["in-person", "telephone", "no-preference"],
    },
  ] as { value: string; label: string; timeZoneNote: string; methods: string[] }[],
  /** Rule 01.07. Lower case. Any other preferred language is flagged for interpreter coordination. */
  supportedLanguages: ["english"] as string[],
  /** Rule 01.06. Outside these ranges staff are asked to clarify; the patient is never blocked. */
  plausible: { heightCm: [50, 250], weightKg: [2, 350] },
  /** The only place upload limits are set. The browser, the server and the help text all read them from here. */
  uploads: {
    /** 4 MB. Vercel refuses requests over 4.5 MB by default. See docs/CONNECT_STORAGE.md before raising this. */
    maxBytes: 4_000_000,
    /** Extension to accepted content type. */
    types: { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" } as Record<string, string>,
    /** Files for one question. */
    maxFiles: 20,
    /** Files sent at the same time. */
    parallel: 2,
    /** First bytes of each type. A PDF may have a few other bytes before them. */
    contents: {
      "application/pdf": { bytes: [0x25, 0x50, 0x44, 0x46], anywhere: true },
      "image/jpeg": { bytes: [0xff, 0xd8, 0xff], anywhere: false },
      "image/png": { bytes: [0x89, 0x50, 0x4e, 0x47], anywhere: false },
    } as Record<string, { bytes: number[]; anywhere: boolean }>,
  },
} as const;

export function clinicToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SETTINGS.clinicTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
