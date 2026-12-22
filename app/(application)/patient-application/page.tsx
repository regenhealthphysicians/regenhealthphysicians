import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Logo } from "@/components/BlogChrome";
import PatientApplication from "@/components/patient-application/PatientApplication";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import { isPatientApplicationEnabled } from "@/lib/patient-application/flag";
import { STORE_KIND } from "@/lib/patient-application/store/kind";
import { PHONE_DISPLAY, PHONE_E164 } from "@/lib/site";

export default async function Page() {
  // Render on every request: the form uses today's date.
  await connection();
  if (!isPatientApplicationEnabled()) notFound();

  return (
    <>
      <a className="pa-skip" href="#application">
        Skip to the application
      </a>
      {STORE_KIND === "mock" ? (
        <aside className="pa-demo" aria-label="Preview notice">
          Preview version – please use sample details only.
        </aside>
      ) : null}
      <header className="pa-header">
        <div className="pa-wrap">
          <Link href="/" prefetch={false} className="wordmark">
            <Logo />
            <span>
              REGEN HEALTH{" "}
              <small>PHYSICIANS</small>
            </span>
          </Link>
          <a href={`tel:${PHONE_E164}`} className="pa-phone">
            {PHONE_DISPLAY}
          </a>
        </div>
      </header>
      <main className="pa-main" id="application" tabIndex={-1}>
        <div className="pa-wrap">
          <h1>New Patient Application</h1>
          <p className="pa-intro">
            Welcome to Regen Health Physicians. This application helps our Patient Advocates and medical team understand
            your health history, current concerns and personal treatment goals. Your information will assist with medical
            evaluation and appropriate next steps.
          </p>
          <p className="pa-intro">
            Submitting this application does not confirm eligibility for treatment or obligate you to proceed.
          </p>
          <p className="pa-emergency">
            <strong>Emergency notice:</strong> {SETTINGS.emergencyNotice}
          </p>
          <PatientApplication />
        </div>
      </main>
    </>
  );
}
