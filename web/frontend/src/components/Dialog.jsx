import { useEffect, useRef } from "react";

export function Dialog({ title, className = "", onClose, children }) {
  const ref = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Focus the title, so long text opens at the top
    heading.current.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog-body">
        <h2 ref={heading} tabIndex={-1}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
