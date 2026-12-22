"use client";

import { useState } from "react";
import type { ReviewSection } from "@/lib/patient-application/review";

type Props = { sections: ReviewSection[]; onEdit: (section: ReviewSection["section"]) => void };

/** Everything that will be sent, one part per section, each with its own Edit button. */
export default function Review({ sections, onEdit }: Props) {
  const [open, setOpen] = useState<string[]>([]);
  const all = sections.map((s) => s.section.number);
  const allOpen = open.length === all.length;
  return (
    <section className="pa-section" aria-labelledby="pa-review-title">
      <h3 id="pa-review-title">Review your answers</h3>
      <p className="pa-section-intro">Please check your answers before you sign. Choose Edit to change a section.</p>
      <button type="button" className="pa-btn-outline" onClick={() => setOpen(allOpen ? [] : all)}>
        {allOpen ? "Hide all answers" : "Show all answers"}
      </button>
      <ul className="pa-review">
        {sections.map(({ section, items }) => {
          const isOpen = open.includes(section.number);
          const id = `pa-review-${section.number}`;
          return (
            <li key={section.number}>
              <div className="pa-review-head">
                <button
                  type="button"
                  className="pa-review-toggle"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? open.filter((n) => n !== section.number) : [...open, section.number])}
                >
                  <span>{section.title}</span>
                  <small>{items.length === 0 ? "No answers" : items.length === 1 ? "1 answer" : `${items.length} answers`}</small>
                </button>
                <button type="button" className="pa-link" onClick={() => onEdit(section)}>
                  Edit<span className="sr-only"> {section.title}</span>
                </button>
              </div>
              <div id={id} hidden={!isOpen}>
                {items.length ? (
                  <dl>
                    {items.map((item) => (
                      <div key={item.id}>
                        <dt>{item.label}</dt>
                        {item.lines.map((line, i) => (
                          <dd key={i}>{line}</dd>
                        ))}
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="pa-pending">You didn’t answer any questions in this section.</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
