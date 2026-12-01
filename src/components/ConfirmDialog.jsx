import { useCallback, useEffect, useRef, useState } from "react";
import "./ConfirmDialog.css";

/*
  A themed replacement for window.confirm().

    const { confirm, dialog } = useConfirm();

    if (!(await confirm({ title: "Remove item?", message: "..." }))) return;
    ...
    return <div> ... {dialog} </div>;

  confirm() returns a promise that resolves to true (confirmed) or
  false (cancelled / Escape / clicked outside).
*/

export function useConfirm() {
  const [options, setOptions] = useState(null);
  const resolverRef = useRef(null);

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        resolverRef.current = resolve;
        setOptions(opts);
      }),
    []
  );

  const close = useCallback((result) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setOptions(null);
  }, []);

  const dialog = options ? (
    <ConfirmDialog
      {...options}
      onConfirm={() => close(true)}
      onCancel={() => close(false)}
    />
  ) : null;

  return { confirm, dialog };
}

function ConfirmDialog({
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  // focus the safe option first, and let Escape cancel
  useEffect(() => {
    cancelRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div
        className="confirm-box"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title">{title}</h3>
        <p id="confirm-message">{message}</p>

        <div className="confirm-actions">
          <button
            type="button"
            ref={cancelRef}
            className="confirm-btn confirm-btn-cancel"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`confirm-btn ${
              danger ? "confirm-btn-danger" : "confirm-btn-ok"
            }`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
