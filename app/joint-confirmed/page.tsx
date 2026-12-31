import type { Metadata } from "next";
import Link from "next/link";

// Confirmation page for bookings made on the /joint (20M MUSE) page.
// Lives outside /joint/* because that path is proxied to the funnel site.
export const metadata: Metadata = {
  title: "Consultation booked | Regen Health Physicians",
  robots: { index: false, follow: false },
};

function formatSlot(start?: string): string | null {
  if (!start) return null;
  const d = new Date(start);
  if (Number.isNaN(d.getTime())) return null;
  return (
    d.toLocaleString("en-US", {
      timeZone: "America/New_York",
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }) + " ET"
  );
}

export default async function JointConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string | string[] }>;
}) {
  const sp = await searchParams;
  const start = Array.isArray(sp.start) ? sp.start[0] : sp.start;
  const slot = formatSlot(start);

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "72px 24px 96px" }}>
      <p style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", margin: "0 0 12px" }}>
        Consultation booked
      </p>
      <h1 style={{ fontSize: 40, lineHeight: 1.1, margin: "0 0 20px" }}>You&rsquo;re booked.</h1>
      {slot ? (
        <p style={{ fontSize: 18, margin: "0 0 20px" }}>
          <strong>{slot}</strong>
        </p>
      ) : null}
      <p style={{ fontSize: 16, lineHeight: 1.6, margin: "0 0 16px" }}>
        Your free 20-minute consultation is set. A confirmation is on its way by email, and by text if you opted in.
      </p>
      <p style={{ fontSize: 16, lineHeight: 1.6, margin: "0 0 16px" }}>
        One of our patient advocates will call you at your scheduled time from (917) 905-9661. Save the number so you
        recognize it.
      </p>
      <p style={{ fontSize: 16, lineHeight: 1.6, margin: "0 0 32px" }}>
        Need a different time? Call or text <a href="tel:+19179059661">(917) 905-9661</a>.
      </p>
      <p style={{ margin: 0 }}>
        <Link href="/">Back to the homepage</Link>
      </p>
    </main>
  );
}
