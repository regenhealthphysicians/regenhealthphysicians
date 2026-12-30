"use client";

import { useEffect } from "react";

const SURVEY_ID = "8Ea4EFSxi9dUiDlL0Ynx";

export default function GhlSurvey() {
  // Load GHL's script after the iframe exists, and again on every visit to /book.
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://link.msgsndr.com/js/form_embed.js";
    script.async = true;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <iframe
      src={`https://api.leadconnectorhq.com/widget/survey/${SURVEY_ID}`}
      style={{ border: "none", width: "100%", minHeight: 620 }}
      scrolling="no"
      id={SURVEY_ID}
      title="survey"
      data-cookie-consent="true"
      data-cookie-consent-provider="auto"
    />
  );
}
