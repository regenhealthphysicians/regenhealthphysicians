"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { PATIENT_FORM } from "@/lib/patient-application/config/form";
import { pendingVerification } from "@/lib/patient-application/config/section-32";
import { clinicToday } from "@/lib/patient-application/config/settings";
import { applicableSteps, evaluate, planChange, progress, toggleOption, validate, type ChangePlan } from "@/lib/patient-application/engine";
import { reviewSections } from "@/lib/patient-application/review";
import type { Answer, Answers, Field, FieldError, Row, Section } from "@/lib/patient-application/types";
import Confirmation, { type Receipt } from "./Confirmation";
import ConfirmDialog from "./ConfirmDialog";
import FieldControl, { controlId } from "./FieldControl";
import FilesControl from "./FilesControl";
import Review from "./Review";
import RowsControl from "./RowsControl";
import SignatureControl from "./SignatureControl";
import { recordStep, useStepHistory } from "./useStepHistory";
import { useUploads } from "./useUploads";

type Dialog = { title: string; body: ReactNode; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onStay?: () => void };
type SaveState = { status: "idle" | "working" | "error"; code?: string; message?: string };

const form = PATIENT_FORM;

const OFFLINE = "We couldn’t reach the server. Check your connection and try again.";
const SERVER_PROBLEM = "Something went wrong on our side. Your answers are still on this page. Please try again in a moment.";

async function send(action: "draft" | "submit", body: object): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(`/api/patient-application/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: OFFLINE };
  }
  try {
    if (res.status < 500) return (await res.json()) as Record<string, unknown>;
  } catch {
    // Not a reply from our endpoint; reported below.
  }
  return { ok: false, error: SERVER_PROBLEM };
}

/** Identifies this application, so sending it twice can't create two. Works without https, unlike crypto.randomUUID. */
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
const LAST_STEP = form.steps.at(-1)!.number;

const subscribeNever = () => () => {};
/** False in the page the server sends, true once the form can respond. */
const useReady = () => useSyncExternalStore(subscribeNever, () => true, () => false);

export default function PatientApplication() {
  const ready = useReady();
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [openedEarlier, setOpenedEarlier] = useState<Section[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [dirty, setDirty] = useState(false);
  const [save, setSave] = useState<SaveState>({ status: "idle" });
  const [resumeInput, setResumeInput] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [resumed, setResumed] = useState(false);
  /** Set once the patient has seen the review, so an edit can lead straight back to it. */
  const [reviewed, setReviewed] = useState(false);
  const [sending, setSending] = useState<{ working: boolean; error?: string }>({ working: false });
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  /** The reference of the application being corrected. */
  const [correcting, setCorrecting] = useState<string | null>(null);

  const offerRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef<"heading" | { path: string } | null>(null);
  const submissionKey = useRef<string | undefined>(undefined);
  const inFlight = useRef(false);
  const saving = useRef(false);
  const opening = useRef(false);
  const latestAnswers = useRef(answers);
  useEffect(() => {
    latestAnswers.current = answers;
  }, [answers]);

  const ctx = useMemo(() => ({ today: clinicToday() }), []);
  const rules = useMemo(() => evaluate(form, answers, ctx), [answers, ctx]);
  const bar = useMemo(() => progress(form, answers, step, ctx), [answers, step, ctx]);
  const index = bar.steps.findIndex((s) => s.number === step);
  const previous = bar.steps[index - 1];
  const following = bar.steps[index + 1];
  const sections = form.sections.filter((s) => s.step === step && rules.sectionVisible(s.number));

  useEffect(() => {
    submissionKey.current ??= newKey();
  }, []);

  const { uploads, add: addUploads, retry: retryUpload, discard: discardUploads } = useUploads((fieldId, file) => updateFiles(fieldId, (list) => [...list, file]));
  const uploading = uploads.some((u) => u.status !== "failed");

  // A file dropped beside an upload box would otherwise replace this page, and every answer with it.
  useEffect(() => {
    const keep = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    window.addEventListener("dragover", keep);
    window.addEventListener("drop", keep);
    return () => {
      window.removeEventListener("dragover", keep);
      window.removeEventListener("drop", keep);
    };
  }, []);

  // An opening phone keyboard or a turned phone changes the space left; keep the question being answered in it.
  useEffect(() => {
    const keep = () => {
      const active = document.activeElement;
      if (active?.matches(".pa-field :is(input, select, textarea)")) active.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener("resize", keep);
    return () => window.removeEventListener("resize", keep);
  }, []);

  // Warn before a refresh, a closed tab or a link away while there are answers that are not saved.
  useEffect(() => {
    if (!dirty && !uploading) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, uploading]);

  // A refresh empties the form and would return to the old scroll position, far below the place to enter a code.
  useEffect(() => {
    const before = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (visit?.type === "reload") offerRef.current?.scrollIntoView({ block: "start" });
    return () => {
      window.history.scrollRestoration = before;
    };
  }, []);

  // Move focus after the new step or the errors are on screen, so keyboard and screen reader users land in the right place.
  useEffect(() => {
    if (focusNext.current === "heading") {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: "start" });
    } else if (focusNext.current) {
      focusField(focusNext.current.path);
    }
    focusNext.current = null;
  }, [step, errors]);

  const apply = useCallback(
    (plan: ChangePlan) => {
      setAnswers(plan.next);
      setDirty(true);
      const now = evaluate(form, plan.next, ctx);
      discardUploads((u) => !now.fieldVisible(u.fieldId));
      setSave((s) => (s.status === "error" ? { status: "idle", code: s.code } : s));
      setErrors((list) => {
        // Keep only problems that remain, with their current wording.
        const now = validate(form, plan.next, ctx);
        return list.flatMap((e) => now.find((n) => n.path === e.path) ?? []);
      });
      setOpenedEarlier((list) => {
        const visible = evaluate(form, plan.next, ctx);
        // After the review the patient may jump past later steps too, so mention new sections there as well.
        const added = plan.opened.filter((s) => (reviewed ? s.step !== step : s.step < step) && !list.includes(s));
        return [...list, ...added].filter((s) => visible.sectionVisible(s.number));
      });
      setAnnouncement(plan.opened.length ? `Added to your application: ${plan.opened.map((s) => s.title).join(", ")}.` : "");
    },
    [ctx, step, reviewed, discardUploads],
  );

  /** Applies a change, asking first when it would replace a selection (G06) or clear earlier answers (G03, ROUTE.3). */
  function change(fieldId: string, value: Answer, replaced: string[] = []) {
    const plan = planChange(form, answers, fieldId, value, ctx);
    if (!replaced.length && !plan.removed.length) return apply(plan);
    const before = answers[fieldId];
    const removesEntry = Array.isArray(before) && Array.isArray(value) && form.fields.get(fieldId)?.field.type === "rows" && value.length < before.length;
    setDialog({
      title: removesEntry ? "Remove this entry?" : replaced.length ? "Replace your answer?" : "Remove earlier answers?",
      body: (
        <>
          {replaced.length ? (
            <>
              <p>{removesEntry ? "This entry and its answers will be removed:" : "Your new answer will replace:"}</p>
              <ul>{replaced.map((r) => <li key={r}>{r}</li>)}</ul>
            </>
          ) : null}
          {plan.removed.length ? (
            <>
              <p>These answers no longer apply and will be removed:</p>
              <ul>{plan.removed.map((r) => <li key={r.fieldId}>{plainLabel(r.label)}</li>)}</ul>
            </>
          ) : null}
        </>
      ),
      confirmLabel: removesEntry ? "Remove" : replaced.length ? "Replace" : "Remove answers",
      cancelLabel: "Keep my answers",
      onConfirm: () => {
        apply(plan);
        // The "Remove" button is gone with its entry, so give keyboard users the nearest place to continue.
        if (removesEntry) afterDialog(() => document.getElementById(controlId(fieldId))?.querySelector<HTMLElement>(".pa-btn-outline")?.focus());
      },
    });
  }

  /** An upload can finish after other answers have changed, so this always starts from the latest answers. */
  function updateFiles(fieldId: string, edit: (files: Row[]) => Row[]) {
    const latest = latestAnswers.current;
    if (!evaluate(form, latest, ctx).fieldVisible(fieldId)) return;
    const files = edit(Array.isArray(latest[fieldId]) ? (latest[fieldId] as Row[]) : []);
    const plan = planChange(form, latest, fieldId, files.length ? files : undefined, ctx);
    latestAnswers.current = plan.next;
    apply(plan);
  }

  function show(target: number) {
    focusNext.current = "heading";
    setErrors([]);
    setSending({ working: false });
    setOpenedEarlier((list) => list.filter((s) => s.step !== target));
    if (target === LAST_STEP) setReviewed(true);
    setStep(target);
  }
  function goTo(target: number) {
    if (target !== step) recordStep(target);
    show(target);
  }
  useStepHistory((wanted) => {
    setDialog(null);
    // A step can stop applying after an answer changes; use the nearest one before it.
    show(applicableSteps(form, answers, ctx).filter((s) => s.number <= wanted).at(-1)?.number ?? 1);
  });

  /** G08: shows every problem and moves to one of them, on whichever step it is. */
  function showErrors(found: FieldError[], target = found[0]) {
    focusNext.current = { path: target.path };
    setErrors([...found]);
    if (target.step !== step) {
      recordStep(target.step);
      setStep(target.step);
    }
  }

  function backToReview() {
    const found = validate(form, answers, ctx, step);
    if (found.length) showErrors(found);
    else goTo(LAST_STEP);
  }

  async function submit() {
    if (inFlight.current) return;
    const found = validate(form, answers, ctx);
    if (found.length) return showErrors(found);
    if (uploading) return setSending({ working: false, error: "A file is still uploading. Please wait until it finishes, or cancel it." });
    inFlight.current = true;
    setSending({ working: true });
    const res = await send("submit", { submissionKey: submissionKey.current, answers });
    inFlight.current = false;
    if (res.ok === true) {
      setSending({ working: false });
      setDirty(false);
      setErrors([]);
      setCorrecting(null);
      setSave({ status: "idle" });
      discardUploads(() => true);
      setReceipt(res as unknown as Receipt);
      return;
    }
    setSending({ working: false, error: String(res.error ?? "Your application was not sent. Please try again.") });
    if (Array.isArray(res.errors) && res.errors.length) showErrors(res.errors as FieldError[]);
  }

  /** 32.04: the sent version stays as it is. The correction is acknowledged and signed again, and becomes a new version. */
  function correct() {
    if (!receipt) return;
    setCorrecting(receipt.reference);
    setReceipt(null);
    setAnswers((a) => Object.fromEntries(Object.entries(a).filter(([id]) => !/^s31\.|^s32\.signature$/.test(id))));
    setDirty(true);
    show(LAST_STEP);
  }

  function next() {
    if (!following) return void submit();
    const found = validate(form, answers, ctx, step);
    if (found.length) return showErrors(found);
    const reminder = sections.find((s) => s.reminder && rules.test(s.reminder.when))?.reminder;
    if (!reminder) return goTo(following.number);
    setDialog({
      title: reminder.title,
      body: <p>{reminder.message}</p>,
      confirmLabel: reminder.leave,
      cancelLabel: reminder.stay,
      onConfirm: () => goTo(following.number),
      onStay: () => afterDialog(() => focusField(sections[0].fields[0].id)),
    });
  }

  async function saveDraft() {
    if (saving.current) return;
    saving.current = true;
    const sent = answers;
    setSave((s) => ({ status: "working", code: s.code }));
    const res = await send("draft", { action: "save", answers: sent, step, resumeCode: save.code, submissionKey: submissionKey.current });
    saving.current = false;
    if (res.ok === true && typeof res.resumeCode === "string") {
      setSave({ status: "idle", code: res.resumeCode });
      if (latestAnswers.current === sent) setDirty(false);
      requestAnimationFrame(() => document.getElementById("pa-code-box")?.scrollIntoView({ block: "nearest" }));
    } else {
      setSave((s) => ({ status: "error", code: s.code, message: String(res.error ?? "Your answers were not saved. Try again.") }));
    }
  }

  async function resume() {
    if (opening.current) return;
    opening.current = true;
    setResumeError("");
    const res = await send("draft", { action: "load", resumeCode: resumeInput });
    opening.current = false;
    if (res.ok !== true) {
      setResumeError(String(res.error ?? "No saved application matches this code."));
      document.getElementById("pa-resume-code")?.focus();
      return;
    }
    const loaded = (res.answers ?? {}) as Answers;
    const applicable = progress(form, loaded, 1, ctx).steps;
    const target = applicable.find((s) => s.number === res.step)?.number ?? 1;
    focusNext.current = "heading";
    submissionKey.current = typeof res.submissionKey === "string" ? res.submissionKey : newKey();
    discardUploads(() => true);
    setAnswers(loaded);
    setCorrecting(null);
    setSending({ working: false });
    setReviewed(target === LAST_STEP);
    setErrors([]);
    setOpenedEarlier([]);
    setSave({ status: "idle", code: resumeInput.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/.{1,4}/g)?.join("-") });
    setDirty(false);
    setResumeInput("");
    setResumed(true);
    if (target !== step) recordStep(target);
    setStep(target);
    setAnnouncement("Your saved application is open.");
  }

  function requestResume(e: React.FormEvent) {
    e.preventDefault();
    if (!resumeInput.trim()) {
      setResumeError("Enter your resume code.");
      document.getElementById("pa-resume-code")?.focus();
      return;
    }
    if (!dirty) return void resume();
    setDialog({
      title: "Open your saved application?",
      body: <p>The answers on this page aren’t saved and will be replaced.</p>,
      confirmLabel: "Open saved application",
      cancelLabel: "Keep my answers",
      onConfirm: () => void resume(),
    });
  }

  function openSection(number: string) {
    const target = form.sections.find((s) => s.number === number);
    if (!target) return;
    if (target.step !== step) goTo(target.step);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`pa-section-${number}`)?.scrollIntoView({ block: "start" })));
  }

  function question(field: Field) {
    const shared = {
      field,
      label: rules.label(field),
      value: answers[field.id],
      required: rules.required(field),
      error: errors.find((e) => e.path === field.id)?.message,
      onChange: (v: Answer, replaced?: string[]) => change(field.id, v, replaced),
    };
    if (field.type === "rows") return <RowsControl key={field.id} {...shared} rules={rules} errors={errors} />;
    if (field.type === "files") {
      return (
        <FilesControl
          key={field.id}
          {...shared}
          uploads={uploads.filter((u) => u.fieldId === field.id)}
          onAdd={(files) => addUploads(field.id, files)}
          onRetry={retryUpload}
          onDiscard={(id) => discardUploads((u) => u.id === id)}
          onRemove={(index) => updateFiles(field.id, (list) => list.filter((_, i) => i !== index))}
        />
      );
    }
    if (field.type === "signature") {
      return <SignatureControl key={field.id} {...shared} path={field.id} />;
    }
    return (
      <FieldControl
        key={field.id}
        {...shared}
        path={field.id}
        notes={(field.notes ?? []).filter((n) => rules.test(n.when))}
        onLink={openSection}
        onToggle={(option) => {
          const plan = toggleOption(field, answers[field.id], option);
          change(field.id, plan.next.length ? plan.next : undefined, plan.replaced.map((o) => o.label));
        }}
      />
    );
  }

  const resumeForm = (
        <form onSubmit={requestResume} noValidate autoComplete="off">
          <div className="pa-field">
            <label htmlFor="pa-resume-code">Resume code</label>
            {resumeError ? (
              <p className="pa-error" id="pa-resume-error" role="alert">
                {resumeError}
              </p>
            ) : null}
            <input
              id="pa-resume-code"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
              value={resumeInput}
              aria-invalid={resumeError ? true : undefined}
              aria-describedby={resumeError ? "pa-resume-error" : undefined}
              onChange={(e) => setResumeInput(e.target.value)}
            />
          </div>
          <button type="submit" className="pa-btn-outline">
            Open my application
          </button>
        </form>
  );
  // Shown in full above the questions on the first step, where someone returning to the page will look for it.
  const offerResume = step === 1 && !resumed;
  const isDone = (n: number) => bar.done.includes(n);

  if (receipt) return <Confirmation receipt={receipt} onCorrect={correct} />;

  return (
    <div className="pa-layout">
      <nav className="pa-steps" aria-label="Application steps">
        <ol>
          {bar.steps.map((s, i) => (
            <li
              key={s.number}
              className={s.number === step ? "is-current" : isDone(s.number) ? "is-done" : undefined}
              aria-current={s.number === step ? "step" : undefined}
            >
              {i < index ? (
                <button type="button" onClick={() => goTo(s.number)}>
                  {s.title}
                  <span className="sr-only">{isDone(s.number) ? " (answered, go back)" : " (not answered yet, go back)"}</span>
                </button>
              ) : (
                <span>
                  {s.title}
                  {isDone(s.number) ? <span className="sr-only"> (answered)</span> : null}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="pa-card">
        <div className="pa-progress-row">
          <span>
            Step {bar.position} of {bar.steps.length}
          </span>
          <span>{bar.percent}% answered</span>
        </div>
        <div
          className="pa-progress"
          role="progressbar"
          aria-label="Application progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={bar.percent}
        >
          <span style={{ width: `${bar.percent}%` }} />
        </div>

        {offerResume ? (
          <section ref={offerRef} className="pa-resume pa-resume-offer" aria-labelledby="pa-resume-title">
            <h2 id="pa-resume-title">Saved an application earlier? Enter your code to continue</h2>
            {resumeForm}
          </section>
        ) : null}

        <form
          noValidate
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <h2 ref={headingRef} tabIndex={-1} className="pa-step-title">
            {form.steps.find((s) => s.number === step)?.title}
          </h2>

          {openedEarlier.length ? (
            <div className="pa-notice" role="status">
              <p>Your last answer adds questions to another step:</p>
              <ul>
                {openedEarlier.map((s) => (
                  <li key={s.number}>
                    <button type="button" className="pa-link" onClick={() => goTo(s.step)}>
                      Go to {s.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {errors.length ? (
            <div className="pa-summary" role="alert">
              <p>{errors.length === 1 ? "One answer needs attention:" : `${errors.length} answers need attention:`}</p>
              <ul>
                {errors.map((e) => (
                  <li key={e.path}>
                    <button type="button" className="pa-link" onClick={() => (e.step === step ? focusField(e.path) : showErrors(errors, e))}>
                      {e.label}: {e.message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {step === LAST_STEP ? (
            <>
              {correcting ? (
                <p className="pa-notice">
                  You are correcting application {correcting}. The version you sent is kept. Please tick the acknowledgments
                  {rules.test(pendingVerification) ? "" : ", sign"} and send it again.
                </p>
              ) : null}
              {uploads.length ? (
                <div className="pa-notice" role="status">
                  <p>These files have not been uploaded. You can send your application without them.</p>
                  <ul>
                    {uploads.map((u) => (
                      <li key={u.id}>
                        <span className="pa-file-name">{u.file.name}</span>: {u.status === "failed" ? "not uploaded" : `uploading ${u.progress}%`}{" "}
                        <button type="button" className="pa-link" onClick={() => openSection(form.fields.get(u.fieldId)!.section.number)}>
                          Go to this file
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <Review sections={reviewSections(form, answers, ctx, LAST_STEP)} onEdit={(s) => openSection(s.number)} />
            </>
          ) : null}

          {sections.map((section) => (
            <section key={section.number} className="pa-section" aria-labelledby={`pa-section-${section.number}`}>
              <h3 id={`pa-section-${section.number}`}>{section.title}</h3>
              {section.intro ? <p className="pa-section-intro">{section.intro}</p> : null}
              {/* Disabled until the form can respond, so an early tap or early typing is never lost. */}
              <fieldset className="pa-fields" disabled={!ready}>
                {grouped(section.fields.filter((f) => rules.fieldVisible(f.id))).map(({ name, fields }) =>
                  name ? (
                    <div key={`${name} ${fields[0].id}`} className="pa-row pa-group" role="group" aria-label={name}>
                      <p className="pa-row-title">{name}</p>
                      <div className="pa-fields">{fields.map(question)}</div>
                    </div>
                  ) : (
                    fields.map(question)
                  ),
                )}
              </fieldset>
            </section>
          ))}

          {sending.error ? (
            <p className="pa-error" role="alert">
              {sending.error}
            </p>
          ) : null}
          <div className="pa-actions">
            {previous ? (
              <button type="button" className="pa-btn-quiet" onClick={() => goTo(previous.number)}>
                Back
              </button>
            ) : (
              <span />
            )}
            <div className="pa-actions-end">
              {reviewed && following ? (
                <button type="button" className="pa-btn-outline" onClick={backToReview} disabled={!ready}>
                  Back to review
                </button>
              ) : null}
              <button type="submit" className="pa-btn" disabled={!ready || sending.working}>
                {!ready ? "Loading…" : following ? "Next" : sending.working ? "Sending…" : rules.test(pendingVerification) ? "Send for staff verification" : "Submit application"}
              </button>
            </div>
          </div>
        </form>

        <div className="pa-save">
          {correcting ? (
            <p>A sent application can’t be saved as a draft. Please send your correction before you leave this page.</p>
          ) : (
            <>
              <button type="button" className="pa-btn-outline" onClick={() => void saveDraft()} disabled={!ready || save.status === "working"}>
                {save.status === "working" ? "Saving…" : "Save and finish later"}
              </button>
              <div role="status">
                {dirty ? <p>{save.code ? "Your latest changes are not saved yet." : "Not saved yet."}</p> : null}
                {save.code && !dirty ? <p>Your answers are saved.</p> : null}
                {uploads.length ? <p>Files that have not finished uploading are not part of a saved application.</p> : null}
                {save.status === "error" ? <p className="pa-error">{save.message}</p> : null}
              </div>
              {save.code ? <ResumeCode key={save.code} code={save.code} /> : null}
              {offerResume ? null : (
                <details className="pa-resume">
                  <summary>Open a saved application</summary>
                  {resumeForm}
                </details>
              )}
            </>
          )}
        </div>

        <p className="sr-only" role="status">
          {announcement}
        </p>
      </div>

      {dialog ? (
        <ConfirmDialog
          title={dialog.title}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          onCancel={() => {
            setDialog(null);
            dialog.onStay?.();
          }}
          onConfirm={() => {
            setDialog(null);
            dialog.onConfirm();
          }}
        >
          {dialog.body}
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

/** Neighbouring questions that belong to one entry are drawn together. */
function grouped(fields: Field[]): { name?: string; fields: Field[] }[] {
  const out: { name?: string; fields: Field[] }[] = [];
  for (const field of fields) {
    const last = out.at(-1);
    if (last && last.name === field.group) last.fields.push(field);
    else out.push({ name: field.group, fields: [field] });
  }
  return out;
}

/** In a list of answers, "(optional)" reads as if it belonged to the answer. */
const plainLabel = (label: string) => label.replace(/ \(optional\)$/, "");

function ResumeCode({ code }: { code: string }) {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }
  return (
    <section id="pa-code-box" className="pa-code-box" aria-labelledby="pa-code-title">
      <h3 id="pa-code-title">Your resume code</h3>
      <div className="pa-code-row">
        <strong className="pa-code">{code}</strong>
        <button type="button" className="pa-btn-outline" onClick={() => void copy()}>
          {copied === "yes" ? "Copied" : "Copy code"}
        </button>
      </div>
      <p>Keep this code safe and private. You need it to open your application again, and we can’t recover it if you lose it.</p>
      <p role="status" className={copied === "no" ? undefined : "sr-only"}>
        {copied === "yes" ? "Code copied." : copied === "no" ? "The code couldn’t be copied. Please write it down." : ""}
      </p>
    </section>
  );
}

function focusField(path: string) {
  const el = document.getElementById(controlId(path));
  const target = el?.matches("input, textarea, select") ? el : el?.querySelector<HTMLElement>("input, textarea, select");
  target?.focus({ preventScroll: true });
  // Start at the question itself, so its label and message are on screen even when its list is taller than a phone.
  target?.closest(".pa-field")?.scrollIntoView({ block: "start" });
}

/** Runs once the dialog has closed and handed focus back. */
function afterDialog(action: () => void) {
  requestAnimationFrame(action);
}
