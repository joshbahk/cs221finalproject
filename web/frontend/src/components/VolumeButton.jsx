import { useState } from "react";
import { getLevel, LEVELS, setLevel } from "../sounds";
import { Pixel } from "./Pixel";

/** A speaker that steps through the sound levels, one per click. */
export function VolumeButton() {
  const [level, setShown] = useState(getLevel);
  const label = `Volume: ${LEVELS[level].name}`;
  return (
    <button
      type="button"
      className="btn volume"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = (level + 1) % LEVELS.length;
        setLevel(next);
        setShown(next);
      }}
    >
      <Pixel art={`speaker${level}`} />
    </button>
  );
}
