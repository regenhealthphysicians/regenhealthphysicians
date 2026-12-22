"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** A native modal dialog: the browser keeps focus inside and closes it on Escape. */
export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const openedFrom = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      // React has already detached the dialog here, so the browser can't return focus by itself.
      if (openedFrom instanceof HTMLElement && openedFrom.isConnected) openedFrom.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="pa-dialog"
      aria-labelledby="pa-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <div className="pa-dialog-body">
        <h2 id="pa-dialog-title">{title}</h2>
        {children}
      </div>
      <div className="pa-dialog-actions">
        <button type="button" className="pa-btn-quiet" onClick={onCancel} autoFocus>
          {cancelLabel}
        </button>
        <button type="button" className="pa-btn" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
