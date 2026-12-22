"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Answer } from "@/lib/patient-application/types";
import { isDrawn, SIGNATURE } from "@/lib/patient-application/validators";
import type { FieldProps } from "./FieldControl";
import { controlId } from "./FieldControl";

type Props = Pick<FieldProps, "label" | "value" | "required" | "error"> & { path: string; onChange: (value: Answer, replaced?: string[]) => void };
type Mode = "type" | "draw";

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, Math.round(n)));

/** Typing works for everyone, including keyboard and screen reader users. Drawing works with a finger, pen or mouse. */
export default function SignatureControl({ path, label, value, required, error, onChange }: Props) {
  const id = controlId(path);
  const signature = typeof value === "string" ? value : "";
  const [wanted, setWanted] = useState<Mode>("type");
  // An existing signature decides, for example after opening a saved application.
  const mode: Mode = signature ? (isDrawn(signature) ? "draw" : "type") : wanted;
  const describedBy = [`${id}-help`, error ? `${id}-error` : ""].filter(Boolean).join(" ");

  function choose(next: Mode) {
    if (next === mode) return;
    setWanted(next);
    if (signature) onChange(undefined, ["The signature you already added"]);
  }

  return (
    <fieldset className="pa-field" id={id} aria-describedby={describedBy}>
      <legend>
        {label}
        {required ? <span className="pa-required"> (required)</span> : null}
      </legend>
      {error ? (
        <p className="pa-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
      <div className="pa-options pa-options-inline pa-signature-mode">
        {([["type", "Type my name"], ["draw", "Draw my signature"]] as const).map(([v, text]) => (
          <label key={v} className="pa-option">
            <input type="radio" name={`${id}-mode`} checked={mode === v} onChange={() => choose(v)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
      {mode === "type" ? (
        <>
          <p className="pa-help" id={`${id}-help`}>
            Type your full legal name to sign.
          </p>
          <input
            id={`${id}-text`}
            type="text"
            autoComplete="off"
            aria-label={`${label}: type your full legal name`}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            required={required}
            value={signature}
            onChange={(e) => {
              setWanted("type");
              onChange(e.target.value || undefined);
            }}
          />
        </>
      ) : (
        <>
          <p className="pa-help" id={`${id}-help`}>
            Sign inside the box with your finger, a pen or the mouse.
          </p>
          <Pad signature={signature} invalid={Boolean(error)} onChange={onChange} />
        </>
      )}
    </fieldset>
  );
}

function Pad({ signature, invalid, onChange }: { signature: string; invalid: boolean; onChange: (value: Answer) => void }) {
  const [stroke, setStroke] = useState("");
  const drawing = useRef<{ pointer: number; path: string; x: number; y: number } | null>(null);
  const saved = signature.slice(SIGNATURE.prefix.length);

  function point(e: { clientX: number; clientY: number }, box: DOMRect) {
    return {
      x: clamp(((e.clientX - box.left) / box.width) * SIGNATURE.width, SIGNATURE.width),
      y: clamp(((e.clientY - box.top) / box.height) * SIGNATURE.height, SIGNATURE.height),
    };
  }
  function start(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = point(e, e.currentTarget.getBoundingClientRect());
    drawing.current = { pointer: e.pointerId, path: `M${x} ${y}`, x, y };
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const line = drawing.current;
    if (!line || line.pointer !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const each of events.length ? events : [e.nativeEvent]) {
      const { x, y } = point(each, box);
      const full = signature.length + line.path.length > SIGNATURE.maxLength - SIGNATURE.prefix.length - 10;
      if (full || Math.hypot(x - line.x, y - line.y) < 2) continue;
      Object.assign(line, { x, y, path: `${line.path}L${x} ${y}` });
    }
    setStroke(line.path);
  }
  /** Also runs when the phone interrupts the touch, so nothing already drawn is lost. */
  function end(e: PointerEvent<SVGSVGElement>) {
    const line = drawing.current;
    if (!line || line.pointer !== e.pointerId) return;
    drawing.current = null;
    setStroke("");
    if (line.path.includes("L")) onChange((signature || SIGNATURE.prefix) + line.path);
  }

  return (
    <div className="pa-pad">
      <svg
        viewBox={`0 0 ${SIGNATURE.width} ${SIGNATURE.height}`}
        role="img"
        aria-label={signature ? "Your drawn signature" : "Signature box, empty. To sign with a keyboard, choose “Type my name”."}
        className={invalid ? "is-invalid" : undefined}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <line x1="30" x2={SIGNATURE.width - 30} y1="195" y2="195" className="pa-pad-line" />
        <path d={saved + stroke} />
      </svg>
      <button type="button" className="pa-link" disabled={!signature} onClick={() => onChange(undefined)}>
        Clear signature
      </button>
    </div>
  );
}
