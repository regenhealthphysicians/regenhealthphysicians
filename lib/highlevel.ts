import { MAIN_SITE_BOOKING } from "@/lib/booking";
import type { ConsultationPayload } from "@/lib/consultation";

const API_BASE = "https://services.leadconnectorhq.com";
const API_VERSION = "2021-07-28";

/** NY 2 patient advocates (round robin). IDs only, no personal data. */
export const OWNER_LEXI = "aHW7DPH6xoxVYBo0knZP";
export const OWNER_ROHIT = "IOlxuMddob4zkjMuQBfR";
const OWNER_IDS = [OWNER_LEXI, OWNER_ROHIT] as const;

export function highlevelToken(): string {
  return (process.env.HIGHLEVEL_NY2_TOKEN || "").trim();
}

export function highlevelLocationId(): string {
  return (process.env.HIGHLEVEL_NY2_LOCATION_ID || MAIN_SITE_BOOKING.locationId).trim();
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Version: API_VERSION,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

function splitName(body: ConsultationPayload): { firstName: string; lastName: string; name: string } {
  const first = (body.firstName || "").trim();
  const last = (body.lastName || "").trim();
  if (first || last) {
    return { firstName: first, lastName: last, name: [first, last].filter(Boolean).join(" ") };
  }
  const full = (body.name || "").trim();
  const parts = full.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
    name: full,
  };
}

export type OwnerState = "assigned" | "already-owned" | "skipped" | "failed";
export type NoteState = "saved" | "failed" | "none";

export type UpsertResult = {
  contactId: string;
  created: boolean;
  owner: OwnerState;
  note: NoteState;
};

export class HighLevelError extends Error {
  stage: "upsert" | "tag" | "config";
  status: number;
  constructor(stage: HighLevelError["stage"], status: number) {
    super(`${stage}-failed`);
    this.stage = stage;
    this.status = status;
  }
}

/**
 * Pick the advocate with fewer contacts in the most recent list, so new leads
 * split evenly like the W20 round robin. Read-only; falls back to a coin flip.
 */
async function pickOwner(token: string, locationId: string): Promise<string> {
  try {
    const res = await fetch(
      `${API_BASE}/contacts/?locationId=${encodeURIComponent(locationId)}&limit=100`,
      { headers: authHeaders(token), cache: "no-store" },
    );
    if (res.ok) {
      const data = (await res.json()) as { contacts?: Array<{ assignedTo?: string }> };
      const counts = new Map<string, number>(OWNER_IDS.map((id) => [id, 0]));
      for (const c of data.contacts || []) {
        if (c.assignedTo && counts.has(c.assignedTo)) counts.set(c.assignedTo, (counts.get(c.assignedTo) || 0) + 1);
      }
      const lexi = counts.get(OWNER_LEXI) || 0;
      const rohit = counts.get(OWNER_ROHIT) || 0;
      if (lexi !== rohit) return lexi < rohit ? OWNER_LEXI : OWNER_ROHIT;
    }
  } catch {
    /* fall through to the coin flip */
  }
  return Math.random() < 0.5 ? OWNER_LEXI : OWNER_ROHIT;
}

async function postNote(token: string, contactId: string, note: string): Promise<boolean> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${API_BASE}/contacts/${encodeURIComponent(contactId)}/notes`, {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify({ body: note.slice(0, 8000) }),
      });
      if (res.ok) return true;
    } catch {
      /* retry once */
    }
  }
  return false;
}

export async function upsertMainWebsiteContact(
  body: ConsultationPayload,
  tags: string[],
  opts?: { source?: string; customFields?: Array<{ id: string; key: string; field_value: string }>; assignOwner?: boolean },
): Promise<UpsertResult> {
  const token = highlevelToken();
  if (!token) throw new HighLevelError("config", 0);
  const locationId = highlevelLocationId();
  if (locationId !== MAIN_SITE_BOOKING.locationId) {
    throw new HighLevelError("config", 0);
  }

  const names = splitName(body);
  const upsertRes = await fetch(`${API_BASE}/contacts/upsert`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      locationId,
      firstName: names.firstName || undefined,
      lastName: names.lastName || undefined,
      name: names.name || undefined,
      email: (body.email || "").trim().toLowerCase() || undefined,
      phone: (body.phone || "").trim() || undefined,
      source: opts?.source || "Main website",
      timezone: "America/New_York",
      country: "US",
      ...(opts?.customFields?.length ? { customFields: opts.customFields } : {}),
    }),
  });
  if (!upsertRes.ok) {
    throw new HighLevelError("upsert", upsertRes.status);
  }
  const upserted = (await upsertRes.json()) as {
    contact?: { id?: string; assignedTo?: string };
    new?: boolean;
  };
  const contactId = upserted.contact?.id || "";
  if (!contactId) throw new HighLevelError("upsert", 200);

  const allTags = [...tags];
  const note = (body.note || "").trim();
  let noteState: NoteState = "none";
  if (note) {
    noteState = (await postNote(token, contactId, note)) ? "saved" : "failed";
    if (noteState === "failed") allTags.push("Main website · note failed");
  }

  if (allTags.length) {
    const tagRes = await fetch(`${API_BASE}/contacts/${encodeURIComponent(contactId)}/tags`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ tags: allTags }),
    });
    if (!tagRes.ok) throw new HighLevelError("tag", tagRes.status);
  }

  // Owner: only when the contact has no owner yet. Never overrides an existing owner.
  let owner: OwnerState = "skipped";
  if (opts?.assignOwner === false) {
    owner = "skipped";
  } else if (upserted.contact?.assignedTo) {
    owner = "already-owned";
  } else {
    try {
      const ownerId = await pickOwner(token, locationId);
      const ownerRes = await fetch(`${API_BASE}/contacts/${encodeURIComponent(contactId)}`, {
        method: "PUT",
        headers: authHeaders(token),
        body: JSON.stringify({ assignedTo: ownerId }),
      });
      owner = ownerRes.ok ? "assigned" : "failed";
    } catch {
      owner = "failed";
    }
  }

  return { contactId, created: Boolean(upserted.new), owner, note: noteState };
}
