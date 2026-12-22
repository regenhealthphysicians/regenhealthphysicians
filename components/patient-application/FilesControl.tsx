"use client";

import { useRef, useState } from "react";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import type { Answer, Field, Row } from "@/lib/patient-application/types";
import { ACCEPT, fileSize, MAX_MB } from "@/lib/patient-application/uploads";
import { controlId } from "./FieldControl";
import type { Upload } from "./useUploads";

type Props = {
  field: Field;
  label: string;
  value: Answer;
  error?: string;
  /** Files for this question that have not arrived yet. */
  uploads: Upload[];
  onAdd: (files: File[]) => void;
  onRetry: (id: number) => void;
  onDiscard: (id: number) => void;
  onRemove: (index: number) => void;
};

const MAX_FILES = SETTINGS.uploads.maxFiles;

export default function FilesControl({ field, label, value, error, uploads, onAdd, onRetry, onDiscard, onRemove }: Props) {
  const id = controlId(field.id);
  const uploaded = Array.isArray(value) ? (value as Row[]) : [];
  const [notice, setNotice] = useState("");
  const [over, setOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const count = uploaded.length + uploads.length;
  const full = count >= MAX_FILES;

  function add(chosen: File[]) {
    if (!chosen.length) return;
    const isListed = (f: File) =>
      uploads.some((u) => u.file.name === f.name && u.file.size === f.size) || uploaded.some((u) => u["file.name"] === f.name && u["file.size"] === String(f.size));
    const fresh = chosen.filter((f) => !isListed(f));
    const room = Math.max(0, MAX_FILES - count);
    const same = chosen.length - fresh.length;
    setNotice(
      [
        same ? (same === 1 ? "1 file is already in the list." : `${same} files are already in the list.`) : "",
        fresh.length > room ? `You can add up to ${MAX_FILES} files here. ${fresh.length - room} not added.` : "",
      ].filter(Boolean).join(" "),
    );
    if (room) onAdd(fresh.slice(0, room));
  }
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = [...(e.target.files ?? [])];
    e.target.value = "";
    add(chosen);
  };
  /** The button that was pressed disappears with its file, so continue from the file picker. */
  const thenFocus = (action: () => void) => () => {
    action();
    setNotice("");
    picker.current?.focus();
  };
  const active = uploads.filter((u) => u.status !== "failed").length;
  const failed = uploads.length - active;

  return (
    <fieldset
      className={over ? "pa-field pa-drop is-over" : "pa-field pa-drop"}
      id={id}
      aria-describedby={`${id}-help`}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        add([...e.dataTransfer.files]);
      }}
    >
      <legend>{label}</legend>
      <p className="pa-help" id={`${id}-help`}>
        PDF, JPG or PNG, up to {MAX_MB} MB each. You can add several. {field.help}
      </p>
      {error ? <p className="pa-error">{error}</p> : null}
      <div className="pa-pickers">
        <span className="pa-btn-outline pa-file-pick">
          {count ? "Add more files" : "Choose files"}
          <input ref={picker} type="file" multiple accept={ACCEPT} disabled={full} aria-label={`${count ? "Add more files" : "Choose files"}: ${label}`} onChange={pick} />
        </span>
        <span className="pa-btn-outline pa-file-pick pa-camera">
          Take a photo
          <input type="file" accept="image/jpeg" capture="environment" disabled={full} aria-label={`Take a photo: ${label}`} onChange={pick} />
        </span>
        <span className="pa-drop-hint" aria-hidden="true">
          or drop files here
        </span>
      </div>
      <p className="pa-error pa-file-notice" role="alert">
        {notice}
      </p>
      <p className="sr-only" role="status">
        {[active ? `Uploading ${active}` : "", failed ? `${failed} not uploaded` : "", uploaded.length ? `${uploaded.length} uploaded` : ""].filter(Boolean).join(", ")}
      </p>
      {count ? (
        <ul className="pa-files" aria-label={`Files: ${label}`}>
          {uploaded.map((f, i) => (
            <li key={String(f["file.id"])}>
              <div className="pa-file">
                <span className="pa-file-name">{String(f["file.name"])}</span>
                <span className="pa-file-state is-done">Uploaded, {fileSize(Number(f["file.size"]))}</span>
              </div>
              <button type="button" className="pa-link" onClick={thenFocus(() => onRemove(i))}>
                Remove<span className="sr-only"> {String(f["file.name"])}</span>
              </button>
            </li>
          ))}
          {uploads.map((u) => (
            <li key={`upload-${u.id}`}>
              <div className="pa-file">
                <span className="pa-file-name">{u.file.name}</span>
                {u.status === "failed" ? (
                  <span className="pa-file-state is-failed">Not uploaded. {u.error}</span>
                ) : (
                  <>
                    <span className="pa-file-state">
                      {u.status === "waiting" ? "Waiting" : `Uploading ${u.progress}%`}, {fileSize(u.file.size)}
                    </span>
                    <progress max={100} value={u.progress} aria-label={`Uploading ${u.file.name}`} />
                  </>
                )}
              </div>
              {u.canRetry && u.status === "failed" ? (
                <button type="button" className="pa-link" onClick={() => onRetry(u.id)}>
                  Retry<span className="sr-only"> {u.file.name}</span>
                </button>
              ) : null}
              <button type="button" className="pa-link" onClick={thenFocus(() => onDiscard(u.id))}>
                {u.status === "failed" ? "Remove" : "Cancel"}
                <span className="sr-only"> {u.file.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </fieldset>
  );
}
