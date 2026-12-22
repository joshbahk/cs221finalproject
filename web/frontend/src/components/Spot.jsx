import { useRef, useState } from "react";

const DRAG_START = 8; // smaller movements still count as a tap

/**
 * A place on the table that can hold a card. Tap it, press Enter on it, or
 * (when `onDrop` is given) pick its card up and drop it on another spot.
 */
export function Spot({ id, label, className = "", active, picked, onTap, onDrop, children }) {
  const [offset, setOffset] = useState(null);
  const start = useRef(null);
  const dragged = useRef(false);
  const cardRef = useRef(null);

  const down = (e) => {
    dragged.current = false;
    if (!onDrop || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;
    if (!dragged.current && Math.hypot(x, y) < DRAG_START) return;
    dragged.current = true;
    setOffset({ x, y });
  };
  const up = (e) => {
    if (!start.current) return;
    start.current = null;
    setOffset(null);
    if (!dragged.current) return;
    const target = document
      .elementsFromPoint(e.clientX, e.clientY)
      .map((el) => el.closest("[data-spot]")?.dataset.spot)
      .find((spot) => spot && spot !== id);
    onDrop(target, cardRef.current.getBoundingClientRect());
  };
  const cancel = () => {
    start.current = null;
    setOffset(null);
  };

  return (
    <button
      type="button"
      data-spot={id}
      aria-label={label}
      aria-disabled={!active}
      aria-pressed={picked}
      className={[
        "spot", className,
        active && "spot--active",
        picked && "spot--picked",
        onDrop && "spot--grab",
        offset && "spot--dragging",
      ].filter(Boolean).join(" ")}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      onClick={() => {
        if (dragged.current) dragged.current = false;
        else onTap?.();
      }}
    >
      <span
        ref={cardRef}
        className="spot-card"
        style={offset && { transform: `translate(${offset.x}px, ${offset.y}px) rotate(${Math.max(-9, Math.min(9, offset.x / 14))}deg)` }}
      >
        {children}
      </span>
    </button>
  );
}
