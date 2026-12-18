/** PHI-free outcome log. Never pass names, emails, phones, messages or IDs. */
export type LeadLog = {
  route: "consultation" | "newsletter" | "partners" | "chat-qualify" | "joint-lead" | "private-consult";
  kind?: string;
  status: number;
  mode: "upserted" | "dry-run" | "rejected" | "error" | "ignored";
  reason?: string;
  stage?: string;
  hlStatus?: number;
  created?: boolean;
  owner?: string;
  note?: string;
  host?: string;
  ms?: number;
};

export function logLead(entry: LeadLog): void {
  const line = JSON.stringify({ evt: "lead_api", ...entry });
  if (entry.mode === "error" || (entry.mode === "dry-run" && /regenhealthny\.com$/i.test(entry.host || ""))) {
    // A dry-run on the public host means real leads are being dropped.
    console.error(line);
  } else {
    console.log(line);
  }
}
