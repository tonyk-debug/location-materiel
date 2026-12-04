import { useEffect, useState } from "react";

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const boxStyle = {
  background: "white",
  color: "black",
  padding: "1.5rem",
  borderRadius: "8px",
  maxWidth: "400px",
  width: "90%",
};

export default function ConfirmModal({
  open,
  title = "Confirmation",
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  danger = false,
  onConfirm,
  onCancel,
}) {
  const [running, setRunning] = useState(false);

  // escape
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape" && !running) onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, running, onCancel]);

  if (!open) return null;

  async function handleConfirm() {
    setRunning(true);
    try {
      await onConfirm();
    } finally {
      setRunning(false);
    }
  }

  function handleBackdropClick() {
    if (!running) onCancel();
  }

  return (
    <div style={overlayStyle} onClick={handleBackdropClick}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        style={boxStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>

        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
          <button type="button" onClick={onCancel} disabled={running} autoFocus>
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={running}
            style={danger ? { background: "#c62828", color: "white" } : undefined}
          >
            {running ? "En cours..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}