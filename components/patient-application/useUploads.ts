"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SETTINGS } from "@/lib/patient-application/config/settings";
import type { Row } from "@/lib/patient-application/types";
import { checkFile, HEAD_BYTES, TOO_LARGE } from "@/lib/patient-application/uploads";

/** A file on its way. Once it has arrived it leaves this list and becomes part of the answers. */
export type Upload = {
  id: number;
  fieldId: string;
  file: File;
  status: "waiting" | "uploading" | "failed";
  /** 0 to 100. */
  progress: number;
  error?: string;
  /** False when trying the same file again can't help. */
  canRetry?: boolean;
};

const NOT_SENT = "This file could not be uploaded. Check your connection and try again.";
const TIMEOUT = 5 * 60 * 1000;

/** XMLHttpRequest, because fetch can't report upload progress. */
function send(file: File, onProgress: (percent: number) => void) {
  const xhr = new XMLHttpRequest();
  const done = new Promise<{ row: Row } | { error: string; canRetry: boolean }>((resolve) => {
    xhr.open("POST", "/api/patient-application/upload");
    xhr.timeout = TIMEOUT;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
    xhr.onerror = xhr.ontimeout = xhr.onabort = () => resolve({ error: NOT_SENT, canRetry: true });
    xhr.onload = () => {
      // The host can refuse a large request before it reaches our endpoint.
      if (xhr.status === 413) return resolve({ error: TOO_LARGE, canRetry: false });
      try {
        const reply = JSON.parse(xhr.responseText) as { ok?: boolean; error?: string; fileId?: string; name?: string; size?: number };
        if (reply.ok && reply.fileId && reply.name) {
          return resolve({ row: { "file.id": reply.fileId, "file.name": reply.name, "file.size": String(reply.size ?? file.size) } });
        }
        if (reply.error && xhr.status < 500) return resolve({ error: reply.error, canRetry: false });
      } catch {
        // Not a reply from our endpoint.
      }
      resolve({ error: "Something went wrong on our side. Please try again.", canRetry: true });
    };
    const body = new FormData();
    body.set("file", file);
    xhr.send(body);
  });
  return { xhr, done };
}

/**
 * Sends files in the background. It lives with the whole form rather than one question, so uploads continue, and failed
 * ones stay listed, while the patient moves between steps.
 */
export function useUploads(onArrived: (fieldId: string, file: Row) => void) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const list = useRef<Upload[]>([]);
  const running = useRef(new Map<number, XMLHttpRequest | null>());
  const lastId = useRef(0);
  const arrived = useRef(onArrived);
  useEffect(() => {
    arrived.current = onArrived;
  });

  const update = useCallback((edit: (current: Upload[]) => Upload[]) => {
    list.current = edit(list.current);
    setUploads(list.current);
  }, []);

  const pump = useCallback(() => {
    const patch = (id: number, change: Partial<Upload>) => update((l) => l.map((u) => (u.id === id ? { ...u, ...change } : u)));
    const exists = (id: number) => list.current.some((u) => u.id === id);
    const run = async ({ id, file, fieldId }: Upload) => {
      running.current.set(id, null);
      patch(id, { status: "uploading", progress: 0, error: undefined });
      let problem: string | null;
      let canRetry = false;
      try {
        problem = checkFile(file, new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer()));
      } catch {
        problem = "This file could not be read. Try again, or choose it again.";
        canRetry = true;
      }
      if (!problem && exists(id)) {
        const { xhr, done } = send(file, (progress) => patch(id, { progress }));
        running.current.set(id, xhr);
        const result = await done;
        if ("row" in result) {
          if (exists(id)) {
            update((l) => l.filter((u) => u.id !== id));
            arrived.current(fieldId, result.row);
          }
        } else {
          problem = result.error;
          canRetry = result.canRetry;
        }
      }
      if (problem) patch(id, { status: "failed", error: problem, canRetry });
      running.current.delete(id);
      next();
    };
    const next = () => {
      while (running.current.size < SETTINGS.uploads.parallel) {
        const waiting = list.current.find((u) => u.status === "waiting" && !running.current.has(u.id));
        if (!waiting) return;
        void run(waiting);
      }
    };
    next();
  }, [update]);

  /** Removes files that are waiting, under way or failed. */
  const discard = useCallback(
    (which: (upload: Upload) => boolean) => {
      const gone = list.current.filter(which);
      if (!gone.length) return;
      update((l) => l.filter((u) => !gone.includes(u)));
      for (const { id } of gone) running.current.get(id)?.abort();
    },
    [update],
  );

  return {
    uploads,
    add: useCallback(
      (fieldId: string, files: File[]) => {
        update((l) => [...l, ...files.map((file): Upload => ({ id: ++lastId.current, fieldId, file, status: "waiting", progress: 0 }))]);
        pump();
      },
      [update, pump],
    ),
    retry: useCallback(
      (id: number) => {
        update((l) => l.map((u) => (u.id === id ? { ...u, status: "waiting", progress: 0, error: undefined } : u)));
        pump();
      },
      [update, pump],
    ),
    discard,
  };
}
